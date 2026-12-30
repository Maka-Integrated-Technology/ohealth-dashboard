import type { AccountContext } from "./account-context";

export const ACCOUNT_INTENTS = [
  "patient",
  "healthcare_professional",
  "pharmacy",
  "laboratory",
  "hospital",
] as const;

export type AccountIntent = (typeof ACCOUNT_INTENTS)[number];
export type OrganizationType = Extract<
  AccountIntent,
  "pharmacy" | "laboratory" | "hospital"
>;

export type ChallengeKind = "signup" | "login" | "recovery" | "oauth";

export interface AuthChallenge {
  challenge_id: string;
  challenge_kind?: ChallengeKind;
  /** Masked address the code was sent to. */
  delivery_target?: string;
  expires_in_seconds?: number;
  flow_expires_in_seconds?: number;
  resend_after_seconds?: number;
  attempts_remaining?: number;
  replacements_remaining?: number;
}

export interface BrowserSession {
  access_token: string;
  expires_in_seconds?: number;
}

export interface MfaChallenge {
  mfa_challenge_id: string;
  methods?: Array<"totp" | "recovery_code">;
  expires_in_seconds?: number;
}

export type LoginResult =
  | { nextStep?: "challenge"; kind: "challenge"; challenge: AuthChallenge }
  | { nextStep?: "mfa"; kind: "mfa"; mfa: MfaChallenge }
  | { nextStep?: "session"; kind: "session"; session: BrowserSession };

export type OAuthResult =
  | { kind: "contact-verification"; challenge: AuthChallenge }
  | { kind: "mfa"; mfa: MfaChallenge }
  | { kind: "session"; session: BrowserSession };

export interface RegistrationBootstrap {
  intents: Array<{
    intent: AccountIntent;
    label: string;
  }>;
  terms: {
    document_type: "terms_of_service";
    version: string;
  };
  privacy: {
    document_type: "privacy_policy";
    version: string;
  };
}

interface CommonSignUpPayload {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
  accepted_terms_version: string;
  accepted_privacy_version: string;
}

export type PersonaSignUpPayload = CommonSignUpPayload & {
  intent: "patient" | "healthcare_professional";
};

export type OrganizationSignUpPayload = CommonSignUpPayload & {
  intent: OrganizationType;
  organization: {
    name: string;
    registration_number: string;
    location: string;
    contact_email: string;
    contact_phone?: string;
  };
};

export type SignUpPayload = PersonaSignUpPayload | OrganizationSignUpPayload;

// Temporary compatibility alias for modules still importing the newer name.
export type SignupPayload = SignUpPayload;

export interface LoginPayload {
  email: string;
  password: string;
}

export interface VerifyChallengePayload {
  challenge_id: string;
  code: string;
}

export interface VerifyMfaPayload {
  mfa_challenge_id: string;
  code: string;
}

export interface CompleteGoogleOAuthPayload {
  transaction_id: string;
  transaction_token: string;
  id_token: string;
}

export interface GoogleSignUpDetails {
  intent: PersonaSignUpPayload["intent"];
  accepted_terms_version: string;
  accepted_privacy_version: string;
}

export type GoogleTransactionPayload = {
  consumer: "web";
  audience: string;
} & ({ operation: "signin" } | ({ operation: "signup" } & GoogleSignUpDetails));

export interface GoogleTransaction {
  transaction_id: string;
  transaction_token: string;
  nonce: string;
  expires_in_seconds: number;
}

export interface MembershipContext {
  id: string;
  organization_id: string;
  organization_type: OrganizationType;
  status: string;
  approval_status?: string;
  onboarding_complete?: boolean;
}

export type { AccountContext } from "./account-context";
export type AuthUser = AccountContext;

// Kept as a compatibility alias for feature modules that still use the old name.
export type AuthSession = BrowserSession;

export interface ResetPasswordPayload {
  challenge_id: string;
  code: string;
  newPassword: string;
}
