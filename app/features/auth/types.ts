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
  email?: string;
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
  supported_intents: AccountIntent[];
  legal_documents: Array<{
    key: string;
    version: string;
    title?: string;
    url?: string;
  }>;
}

export interface SignUpPayload {
  email: string;
  password: string;
  account_intent: AccountIntent;
  legal_document_versions: Record<string, string>;
  first_name?: string;
  last_name?: string;
  organization_name?: string;
  organization_type?: OrganizationType;
}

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
  method?: "totp" | "recovery_code";
}

export interface CompleteGoogleOAuthPayload {
  transaction_id: string;
  id_token: string;
  nonce: string;
}

export interface GoogleTransactionPayload {
  consumer: "web";
  audience: string;
  operation: "signin" | "signup";
  account_intent?: Extract<
    AccountIntent,
    "patient" | "healthcare_professional"
  >;
  legal_document_versions?: Record<string, string>;
}

export interface GoogleTransaction {
  transaction_id: string;
  nonce: string;
  authorization_url?: string;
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
  password: string;
}
