import type {
  OrganizationVerificationStatus,
  ProfessionalVerificationStatus,
} from "~/features/auth/account-context";
import type {
  AccountContext,
  AccountIntent,
  OrganizationType,
} from "~/features/auth/types";

const STORAGE_KEY = "ohealth.mock.account";
const now = new Date().toISOString();

function baseContext(email: string, lastName: string): AccountContext {
  return {
    active_organization_id: null,
    account: {
      id: `account-${email}`,
      email,
      first_name: "Demo",
      last_name: lastName,
      status: "active",
      email_verified: true,
      created_at: now,
      profile: {
        middle_name: null,
        gender: null,
        dob: null,
        phone: null,
        country: null,
        image: null,
        updated_at: now,
      },
    },
    personas: [],
    professional: null,
    memberships: [],
    capabilities: [],
    session: {
      id: "mock-session",
      expires_at: new Date(Date.now() + 900000).toISOString(),
      last_used_at: null,
    },
  };
}

type MockProfessionalStatus = ProfessionalVerificationStatus | "new";

function professional(
  email: string,
  status: MockProfessionalStatus
): AccountContext {
  const verified = status === "verified";
  return {
    ...baseContext(email, "Professional"),
    personas: [{ type: "healthcare_professional", is_active: true }],
    professional:
      status === "new"
        ? null
        : {
            verification_status: status,
            profile_setup_completed: verified,
            is_active: true,
          },
    capabilities: verified
      ? ["persona.professional", "professional.operational"]
      : ["persona.professional"],
  };
}

function patient(email: string): AccountContext {
  return {
    ...baseContext(email, "Patient"),
    personas: [{ type: "patient", is_active: true }],
    capabilities: ["persona.patient"],
  };
}

function organization(
  email: string,
  type: OrganizationType,
  status: OrganizationVerificationStatus
): AccountContext {
  const approved = status === "approved";
  const name = type.charAt(0).toUpperCase() + type.slice(1);
  return {
    ...baseContext(email, name),
    active_organization_id: `org-${type}`,
    memberships: [
      {
        organization_id: `org-${type}`,
        organization_type: type,
        organization_name: `Demo ${name}`,
        organization_verification_status: status,
        organization_is_active: true,
        role: "owner",
        status: "active",
        permission_overrides: [],
      },
    ],
    capabilities: approved
      ? ["organization.member", "organization.operational"]
      : ["organization.member"],
  };
}

const ORGANIZATION_TYPES: OrganizationType[] = [
  "pharmacy",
  "laboratory",
  "hospital",
];

const MOCK_ACCOUNTS: Record<string, AccountContext> = Object.fromEntries(
  [
    professional("pro@ohealth.test", "verified"),
    professional("pro.new@ohealth.test", "new"),
    professional("pro.pending@ohealth.test", "pending"),
    professional("pro.rejected@ohealth.test", "rejected"),
    professional("mfa@ohealth.test", "verified"),
    patient("patient@ohealth.test"),
    ...ORGANIZATION_TYPES.flatMap((type) => [
      organization(`${type}@ohealth.test`, type, "approved"),
      organization(`${type}.new@ohealth.test`, type, "pending"),
      organization(`${type}.pending@ohealth.test`, type, "under_review"),
      organization(`${type}.rejected@ohealth.test`, type, "rejected"),
    ]),
    baseContext("noaccess@ohealth.test", "No Access"),
  ].map((context) => [context.account.email, context])
);

/** Unlisted emails sign in as a verified professional. */
export function signInMockAccount(email = "pro@ohealth.test"): void {
  const key = email.trim().toLowerCase();
  saveMockAccount(MOCK_ACCOUNTS[key] ?? professional(key, "verified"));
}

/** New accounts start unapproved, as they do on the backend. */
export function registerMockAccount(
  email: string,
  intent: AccountIntent
): void {
  if (intent === "patient") saveMockAccount(patient(email));
  else if (intent === "healthcare_professional")
    saveMockAccount(professional(email, "new"));
  else saveMockAccount(organization(email, intent, "pending"));
}

let pending: AccountContext | null = null;

function saveMockAccount(context: AccountContext): void {
  pending = context;
}

/** Called once the code is accepted; survives a page reload. */
export function activateMockAccount(): AccountContext {
  const context =
    pending ??
    readMockAccount() ??
    professional("pro@ohealth.test", "verified");
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
  return context;
}

export function readMockAccount(): AccountContext | null {
  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as AccountContext) : null;
}

/** Applies a backend-side change, such as documents being submitted. */
export function updateMockAccount(
  update: (context: AccountContext) => void
): void {
  const context = readMockAccount();
  if (!context) return;
  update(context);
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(context));
}

export function clearMockAccount(): void {
  pending = null;
  window.sessionStorage.removeItem(STORAGE_KEY);
}
