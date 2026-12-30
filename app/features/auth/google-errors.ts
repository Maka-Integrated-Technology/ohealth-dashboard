import { isAxiosError } from "axios";
import type { ApiErrorResponse } from "~/types/api";

export interface GoogleFailure {
  message: string;
  description?: string;
  redirectTo?: string;
  refreshLegalVersions?: boolean;
}

const RETRY: GoogleFailure = {
  message: "That Google sign-in expired. Please try again.",
};

const FAILURES: Record<string, GoogleFailure> = {
  OAUTH_SIGNUP_REQUIRED: {
    message: "No OHealth account uses this Google email yet.",
    description:
      "Create one here first. Healthcare professionals can sign up with Google.",
    redirectTo: "/sign-up",
  },
  OAUTH_ACCOUNT_LINK_REQUIRED: {
    message: "This email already has a password account.",
    description:
      "Log in with your email and password, or use “Forgot password?” to set a new one.",
    redirectTo: "/login",
  },
  OAUTH_IDENTITY_CONFLICT: {
    message: "This Google account is already registered.",
    description: "Log in with Google instead.",
    redirectTo: "/login",
  },
  OAUTH_LEGAL_VERSION_STALE: {
    message: "Our terms were just updated. Please try again.",
    refreshLegalVersions: true,
  },
  OAUTH_TRANSACTION_INVALID: RETRY,
  OAUTH_TRANSACTION_EXPIRED: RETRY,
  OAUTH_TRANSACTION_REPLAYED: RETRY,
  OAUTH_TOKEN_INVALID: {
    message: "Google sign-in couldn't be confirmed. Please try again.",
  },
  OAUTH_DISABLED: {
    message: "Google sign-in isn't available right now.",
    description: "Use your email and password instead.",
  },
};

/** The API explains Google failures only through `error_code`. */
export function getGoogleFailure(error: unknown): GoogleFailure | undefined {
  if (!isAxiosError<ApiErrorResponse>(error)) return undefined;
  const code = error.response?.data?.error_code;
  return code ? FAILURES[code] : undefined;
}
