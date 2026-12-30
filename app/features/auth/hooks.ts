import { notifyError } from "~/lib/utils/toast";
import { getGoogleFailure } from "./google-errors";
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
  GoogleSignUpDetails,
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
    mutationFn: ({ payload }: { payload: SignUpPayload }) =>
      authApi.signUp(payload),
    onSuccess: (challenge: AuthChallenge, { payload }) => {
      writeFlowState("signup", {
        challengeId: challenge.challenge_id,
        email: payload.email,
        intent: payload.intent,
        deliveryTarget: challenge.delivery_target ?? payload.email,
        resendAfterSeconds: challenge.resend_after_seconds,
      });
      void navigate("/verify-email");
    },
    onError: (error) =>
      handleApiError(error, {
        409: () =>
          notifyError({
            message: "An account with this email already exists.",
            description:
              "Log in instead. If you never verified it or forgot the password, use “Forgot password?” on the login page.",
          }),
      }),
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
          deliveryTarget: result.challenge.delivery_target ?? variables.email,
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
      await finishAuthentication(
        result.session.access_token,
        queryClient,
        navigate
      );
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
          email: flowState.email ?? challenge.delivery_target,
          deliveryTarget: challenge.delivery_target ?? flowState.deliveryTarget,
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

const GOOGLE_TRANSACTION_REFRESH_MS = 4 * 60 * 1000;

/**
 * Google signs the transaction's nonce into its token, so the transaction must
 * exist before the button is drawn. Each one works once and lasts five minutes.
 */
export function useGoogleTransaction(signUp?: GoogleSignUpDetails) {
  return useQuery({
    queryKey: ["auth", "google-transaction", signUp ?? "signin"],
    queryFn: () => {
      const client = {
        consumer: "web",
        audience: ENV_CONFIG.googleClientId,
      } as const;
      return authApi.googleTransaction(
        signUp
          ? { ...client, operation: "signup", ...signUp }
          : { ...client, operation: "signin" }
      );
    },
    enabled: Boolean(ENV_CONFIG.googleClientId),
    staleTime: 0,
    gcTime: 0,
    refetchInterval: GOOGLE_TRANSACTION_REFRESH_MS,
    refetchOnWindowFocus: false,
    retry: false,
  });
}

export function useGoogleLogin() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.completeGoogleOAuth,
    onSuccess: async (result) => {
      if ("mfa_challenge_id" in result) {
        queryClient.setQueryData(QUERY_KEYS.auth.mfa(), result);
        void navigate("/mfa");
        return;
      }
      if ("challenge_id" in result) {
        writeFlowState("oauth", {
          challengeId: result.challenge_id,
          deliveryTarget: result.delivery_target,
          resendAfterSeconds: result.resend_after_seconds,
        });
        void navigate("/verify-email");
        return;
      }
      await finishAuthentication(result.access_token, queryClient, navigate);
    },
    onError: (error) => {
      const failure = getGoogleFailure(error);
      if (!failure) {
        handleApiError(error);
        return;
      }
      notifyError(failure);
      if (failure.redirectTo) void navigate(failure.redirectTo);
      if (failure.refreshLegalVersions)
        void queryClient.invalidateQueries({
          queryKey: ["auth", "registration-bootstrap"],
        });
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: authApi.forgotPassword,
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
