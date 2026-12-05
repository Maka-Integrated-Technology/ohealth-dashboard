export type AccountStatus =
  "pending_verification" | "active" | "suspended" | "deactivated";
export type PersonaType = "patient" | "healthcare_professional";
export type ProfessionalVerificationStatus =
  "pending" | "verified" | "rejected";
export type OrganizationType = "hospital" | "laboratory" | "pharmacy";
export type OrganizationVerificationStatus =
  "pending" | "submitted" | "under_review" | "approved" | "rejected";
export type OrganizationMembershipRole = "owner" | "admin" | "member";
export type OrganizationMembershipStatus =
  "invited" | "active" | "suspended" | "removed";

export const CAPABILITY = {
  PLATFORM_ADMIN: "platform.admin",
  PERSONA_PATIENT: "persona.patient",
  PERSONA_PROFESSIONAL: "persona.professional",
  PROFESSIONAL_OPERATIONAL: "professional.operational",
  ORGANIZATION_MEMBER: "organization.member",
  ORGANIZATION_OPERATIONAL: "organization.operational",
} as const;

export interface AccountContext {
  active_organization_id: string | null;
  account: {
    id: string;
    email: string;
    first_name: string;
    last_name: string;
    status: AccountStatus;
    email_verified: boolean;
    created_at: string;
    profile: {
      middle_name: string | null;
      gender: string | null;
      dob: string | null;
      phone: string | null;
      country: string | null;
      image: string | null;
      updated_at: string;
    };
  };
  personas: { type: PersonaType; is_active: boolean }[];
  professional: {
    verification_status: ProfessionalVerificationStatus;
    profile_setup_completed: boolean;
    is_active: boolean;
  } | null;
  memberships: {
    organization_id: string;
    organization_type: OrganizationType;
    organization_name: string;
    organization_verification_status: OrganizationVerificationStatus;
    organization_is_active: boolean;
    role: OrganizationMembershipRole;
    status: OrganizationMembershipStatus;
    permission_overrides: string[];
  }[];
  capabilities: string[];
  session: { id: string; expires_at: string; last_used_at: string | null };
}

export interface AuthMe {
  address: string | null;
  account_context: AccountContext;
}
