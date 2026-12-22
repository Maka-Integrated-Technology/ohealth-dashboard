import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import {
  clearAuthFlow,
  patchAuthFlow,
  readAuthFlow,
  readFlowState,
  writeFlowState,
} from "~/lib/auth/flow-state";
import { clearSession, setAccessToken } from "~/lib/auth/session";
import { handleApiError } from "~/lib/utils/error-handler";
import { QUERY_KEYS } from "~/lib/utils/query-keys";
import { authApi } from "./api";
import { ENV_CONFIG } from "~/lib/utils/constants";
import { resolvePostAuthRoute } from "./resolve-post-auth-route";
import type {
  AccountIntent,
  AuthChallenge,
  LoginPayload,
  MfaChallenge,
  SignUpPayload,
  VerifyChallengePayload,
} from "./types";

function startSession(accessToken: string): void {
  setAccessToken(accessToken);
}

export function useRegistrationBootstrap() {
  return useQuery({
    queryKey: ["auth", "registration-bootstrap"],
    queryFn: authApi.registrationBootstrap,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useSignUp() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: ({ payload }: { payload: SignUpPayload; phone?: string }) =>
      authApi.signUp(payload),
    onSuccess: (challenge: AuthChallenge, { payload, phone }) => {
      writeFlowState("signup", {
        phone,
        challengeId: challenge.challenge_id,
        email: payload.email,
        intent: payload.intent,
        deliveryTarget: challenge.email ?? payload.email,
        resendAfterSeconds: challenge.resend_after_seconds,
      });
      void navigate("/verify-email");
    },
    onError: (error) => handleApiError(error),
  });
}

export function useLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: LoginPayload) => authApi.login(payload),
    onSuccess: async (result, variables) => {
      if (result.kind === "challenge") {
        writeFlowState("login", {
          challengeId: result.challenge.challenge_id,
          email: variables.email,
          deliveryTarget: result.challenge.email ?? variables.email,
          resendAfterSeconds: result.challenge.resend_after_seconds,
        });
        void navigate("/verify-email");
        return;
      }
      if (result.kind === "mfa") {
        patchAuthFlow({ email: variables.email });
        queryClient.setQueryData(QUERY_KEYS.auth.mfa(), result.mfa);
        void navigate("/mfa");
        return;
      }
      await finishAuthentication(
        result.session.access_token,
        queryClient,
        navigate
      );
    },
    onError: (error) => handleApiError(error),
  });
}

export function useVerifyChallenge() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: VerifyChallengePayload) => {
      const flow = readFlowState();
      return flow?.kind === "login"
        ? authApi.verifyLogin(payload)
        : {
            kind: "session" as const,
            session: await authApi.verifySignup(payload),
            nextStep: "session" as const,
          };
    },
    onSuccess: async (result) => {
      if (result.kind === "mfa") {
        queryClient.setQueryData(QUERY_KEYS.auth.mfa(), result.mfa);
        void navigate("/mfa");
        return;
      }
      if (result.kind !== "session") return;
      const phone = readFlowState("signup")?.phone;
      await finishAuthentication(
        result.session.access_token,
        queryClient,
        navigate
      );
      // The account already exists; a missing phone can be added in settings.
      if (phone) await authApi.updatePhone(phone).catch(() => undefined);
    },
    onError: (error) => handleApiError(error),
  });
}

// Compatibility adapter for existing route modules while the shared auth
// routes migrate to the challenge-based flow.
export function useVerifyEmail() {
  const mutation = useVerifyChallenge();
  type MutationOptions = Parameters<typeof mutation.mutate>[1];
  return {
    ...mutation,
    mutate: (
      payload: { email?: string; code: string; challenge_id?: string },
      options?: MutationOptions
    ) =>
      mutation.mutate(
        {
          challenge_id:
            payload.challenge_id ??
            readAuthFlow().challenge?.challenge_id ??
            "",
          code: payload.code,
        },
        options
      ),
  } as typeof mutation;
}

export function useResendCode() {
  return useMutation({
    mutationFn: async (payload: { email?: string; challenge_id?: string }) => {
      const flowState = readFlowState();
      const challengeId = payload.challenge_id ?? flowState?.challengeId;
      if (!challengeId) throw new Error("No active verification challenge.");
      const challenge =
        flowState?.kind === "login"
          ? await authApi.resendLogin(challengeId)
          : flowState?.kind === "recovery"
            ? await authApi.resendForgotPassword(challengeId)
            : await authApi.resendSignup(challengeId);
      if (flowState) {
        writeFlowState(flowState.kind, {
          ...flowState,
          challengeId: challenge.challenge_id,
          email: flowState.email ?? challenge.email,
          deliveryTarget: challenge.email ?? flowState.deliveryTarget,
          resendAfterSeconds: challenge.resend_after_seconds,
        });
      }
      return challenge;
    },
    onError: (error) => handleApiError(error),
  });
}

export function useMfaChallenge() {
  return useQueryClient().getQueryData<MfaChallenge>(QUERY_KEYS.auth.mfa());
}

export function useVerifyMfa() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.verifyLoginMfa,
    onSuccess: async (session) =>
      finishAuthentication(session.access_token, queryClient, navigate),
    onError: (error) => handleApiError(error),
  });
}

export function useGoogleLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ token }: { token: string }) => {
      const transaction = await authApi.googleTransaction({
        consumer: "web",
        audience: ENV_CONFIG.googleClientId,
        operation: "signin",
      });
      return authApi.completeGoogleOAuth({
        transaction_id: transaction.transaction_id,
        id_token: token,
        nonce: transaction.nonce,
      });
    },
    onSuccess: async (result) => {
      if ("mfa_challenge_id" in result) {
        queryClient.setQueryData(QUERY_KEYS.auth.mfa(), result);
        void navigate("/mfa");
        return;
      }
      if ("challenge_id" in result) {
        writeFlowState("oauth", {
          challengeId: result.challenge_id,
          deliveryTarget: result.email,
          email: result.email,
          resendAfterSeconds: result.resend_after_seconds,
        });
        void navigate("/verify-email");
        return;
      }
      await finishAuthentication(result.access_token, queryClient, navigate);
    },
    onError: (error) => handleApiError(error),
  });
}

export function useForgotPassword() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.forgotPassword,
    onSuccess: (challenge, email) => {
      if (!challenge) return;
      writeFlowState("recovery", {
        challengeId: challenge.challenge_id,
        email,
        resendAfterSeconds: challenge.resend_after_seconds,
      });
      void navigate("/reset-password");
    },
    onError: (error) => handleApiError(error),
  });
}

export function useResetPassword() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.resetPassword,
    onSuccess: () => {
      clearAuthFlow();
      void navigate("/login", { replace: true, state: { reset: true } });
    },
    onError: (error) => handleApiError(error),
  });
}

export function useMe(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.auth.me(),
    queryFn: authApi.me,
    enabled,
    retry: false,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: () => {
      clearSession();
      clearAuthFlow();
      queryClient.clear();
      void navigate("/login", { replace: true });
    },
  });
}

async function finishAuthentication(
  accessToken: string,
  queryClient: ReturnType<typeof useQueryClient>,
  navigate: ReturnType<typeof useNavigate>
): Promise<void> {
  startSession(accessToken);
  const context = await queryClient.fetchQuery({
    queryKey: QUERY_KEYS.auth.me(),
    queryFn: authApi.me,
  });
  const route = resolvePostAuthRoute(context.account_context).path;
  clearAuthFlow();
  void navigate(route, { replace: true });
}

export function intentLabel(intent: AccountIntent): string {
  return intent === "healthcare_professional"
    ? "Healthcare Professional"
    : intent.charAt(0).toUpperCase() + intent.slice(1);
}
