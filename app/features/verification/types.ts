import type {
  OrganizationType,
  OrganizationVerificationStatus,
  ProfessionalVerificationStatus,
} from "~/features/auth/account-context";

export interface ProfessionalVerification {
  professional_id: string;
  verification_status: ProfessionalVerificationStatus;
  documents_complete: boolean;
}

export interface OrganizationVerification {
  organization_id: string;
  verification_status: OrganizationVerificationStatus;
  rejection_reason: string | null;
  updated_at: string;
}

export type ProfessionalDocumentType = "professional_license" | "government_id";

export interface DocumentRequirement {
  type: string;
  label: string;
  placeholder: string;
}

export const PROFESSIONAL_DOCUMENTS: DocumentRequirement[] = [
  {
    type: "professional_license",
    label: "Professional License",
    placeholder: "Upload professional license",
  },
  {
    type: "government_id",
    label: "Government-issued ID",
    placeholder: "Upload government-issued ID",
  },
];

const OPERATING_LICENSE: DocumentRequirement = {
  type: "operating_license",
  label: "Operating License",
  placeholder: "Upload operating license",
};
const BUSINESS_REGISTRATION: DocumentRequirement = {
  type: "business_registration",
  label: "Business Registration",
  placeholder: "Upload business registration",
};
const ACCREDITATION: DocumentRequirement = {
  type: "accreditation_certificate",
  label: "Accreditation Certificate",
  placeholder: "Upload accreditation certificate",
};
const ADMIN_IDENTITY: DocumentRequirement = {
  type: "admin_identity",
  label: "Administrator's Government-issued ID",
  placeholder: "Upload government-issued ID",
};

/** Mirrors the backend's required documents for each organization type. */
export const ORGANIZATION_DOCUMENTS: Record<
  OrganizationType,
  DocumentRequirement[]
> = {
  hospital: [
    OPERATING_LICENSE,
    BUSINESS_REGISTRATION,
    ACCREDITATION,
    ADMIN_IDENTITY,
  ],
  laboratory: [
    OPERATING_LICENSE,
    BUSINESS_REGISTRATION,
    ACCREDITATION,
    ADMIN_IDENTITY,
  ],
  pharmacy: [OPERATING_LICENSE, BUSINESS_REGISTRATION, ADMIN_IDENTITY],
};
