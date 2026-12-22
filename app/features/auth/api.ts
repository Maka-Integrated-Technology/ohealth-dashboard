import axiosInstance from "~/lib/config/axios";
import { unwrapApiData, type ApiEnvelope } from "~/lib/utils/api-response";
import type {
  AuthChallenge,
  BrowserSession,
  CompleteGoogleOAuthPayload,
  GoogleTransaction,
  GoogleTransactionPayload,
  LoginPayload,
  LoginResult,
  MfaChallenge,
  RegistrationBootstrap,
  ResetPasswordPayload,
  SignUpPayload,
  VerifyChallengePayload,
  VerifyMfaPayload,
} from "./types";
import type { AuthMe } from "./account-context";

function isMfaChallenge(data: unknown): data is MfaChallenge {
  return (
    typeof data === "object" &&
    data !== null &&
    typeof (data as MfaChallenge).mfa_challenge_id === "string"
  );
}

function isBrowserSession(data: unknown): data is BrowserSession {
  return (
    typeof data === "object" &&
    data !== null &&
    typeof (data as BrowserSession).access_token === "string"
  );
}

export const authApi = {
  registrationBootstrap: async (): Promise<RegistrationBootstrap> => {
    const { data } = await axiosInstance.get<
      ApiEnvelope<RegistrationBootstrap>
    >("/api/auth/registration/bootstrap");
    return unwrapApiData(data);
  },

  signUp: async (payload: SignUpPayload): Promise<AuthChallenge> => {
    const { data } = await axiosInstance.post<ApiEnvelope<AuthChallenge>>(
      "/api/auth/signup",
      payload
    );
    return unwrapApiData(data);
  },

  verifySignup: async (
    payload: VerifyChallengePayload
  ): Promise<BrowserSession> => {
    const { data } = await axiosInstance.post<ApiEnvelope<BrowserSession>>(
      "/api/auth/browser/verify",
      payload
    );
    return unwrapApiData(data);
  },

  resendSignup: async (challenge_id: string): Promise<AuthChallenge> => {
    const { data } = await axiosInstance.post<ApiEnvelope<AuthChallenge>>(
      "/api/auth/verify/resend",
      { challenge_id }
    );
    return unwrapApiData(data);
  },

  login: async (payload: LoginPayload): Promise<LoginResult> => {
    const { data } = await axiosInstance.post<ApiEnvelope<unknown>>(
      "/api/auth/login",
      payload
    );
    const result = unwrapApiData(data);
    if (isMfaChallenge(result))
      return { kind: "mfa", mfa: result, nextStep: "mfa" };
    if (isBrowserSession(result)) {
      return { kind: "session", session: result, nextStep: "session" };
    }
    return {
      kind: "challenge",
      challenge: result as AuthChallenge,
      nextStep: "challenge",
    };
  },

  verifyLogin: async (
    payload: VerifyChallengePayload
  ): Promise<LoginResult> => {
    const { data } = await axiosInstance.post<ApiEnvelope<unknown>>(
      "/api/auth/browser/login/verify",
      payload
    );
    const result = unwrapApiData(data);
    if (isMfaChallenge(result))
      return { kind: "mfa", mfa: result, nextStep: "mfa" };
    return {
      kind: "session",
      session: result as BrowserSession,
      nextStep: "session",
    };
  },

  verifyLoginMfa: async ({
    mfa_challenge_id,
    code,
  }: VerifyMfaPayload): Promise<BrowserSession> => {
    const { data } = await axiosInstance.post<ApiEnvelope<BrowserSession>>(
      "/api/auth/browser/login/mfa/verify",
      { challenge_id: mfa_challenge_id, code }
    );
    return unwrapApiData(data);
  },

  resendLogin: async (challenge_id: string): Promise<AuthChallenge> => {
    const { data } = await axiosInstance.post<ApiEnvelope<AuthChallenge>>(
      "/api/auth/login/resend",
      { challenge_id }
    );
    return unwrapApiData(data);
  },

  forgotPassword: async (email: string): Promise<AuthChallenge | null> => {
    const { data } = await axiosInstance.post<
      ApiEnvelope<AuthChallenge | null>
    >("/api/auth/forgot-password", { email });
    return unwrapApiData(data);
  },

  resendForgotPassword: async (
    challenge_id: string
  ): Promise<AuthChallenge> => {
    const { data } = await axiosInstance.post<ApiEnvelope<AuthChallenge>>(
      "/api/auth/forgot-password/resend",
      { challenge_id }
    );
    return unwrapApiData(data);
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<void> => {
    await axiosInstance.post("/api/auth/reset-password", payload);
  },

  googleTransaction: async (
    payload: GoogleTransactionPayload
  ): Promise<GoogleTransaction> => {
    const { data } = await axiosInstance.post<ApiEnvelope<GoogleTransaction>>(
      "/api/auth/oauth/google/transactions",
      payload
    );
    return unwrapApiData(data);
  },

  completeGoogleOAuth: async (
    payload: CompleteGoogleOAuthPayload
  ): Promise<BrowserSession | AuthChallenge | MfaChallenge> => {
    const { data } = await axiosInstance.post<ApiEnvelope<unknown>>(
      "/api/auth/browser/oauth/google/complete",
      payload
    );
    return unwrapApiData(data) as BrowserSession | AuthChallenge | MfaChallenge;
  },

  me: async (): Promise<AuthMe> => {
    const { data } =
      await axiosInstance.get<ApiEnvelope<AuthMe>>("/api/auth/me");
    return unwrapApiData(data);
  },

  updatePhone: async (phone: string): Promise<void> => {
    await axiosInstance.patch("/api/auth/me", { phone });
  },

  logout: async (): Promise<void> => {
    await axiosInstance.post("/api/auth/browser/logout");
  },
};
