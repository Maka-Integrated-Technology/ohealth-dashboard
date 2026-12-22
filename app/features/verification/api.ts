import axiosInstance from "~/lib/config/axios";
import { unwrapApiData, type ApiEnvelope } from "~/lib/utils/api-response";
import type {
  OrganizationVerification,
  ProfessionalVerification,
  ProfessionalDocumentType,
} from "./types";

const UPLOAD_TIMEOUT_MS = 60_000;

const organizationHeader = (organizationId: string) => ({
  "X-Organization-Id": organizationId,
});

function toFormData(file: File): FormData {
  const formData = new FormData();
  formData.append("file", file, file.name);
  return formData;
}

export const verificationApi = {
  getProfessional: async (): Promise<ProfessionalVerification> => {
    const { data } = await axiosInstance.get<
      ApiEnvelope<ProfessionalVerification>
    >("/api/professionals/me/verification-status");
    return unwrapApiData(data);
  },

  uploadProfessionalDocument: async (
    type: ProfessionalDocumentType,
    file: File
  ): Promise<void> => {
    await axiosInstance.post(
      `/api/professionals/me/verification-documents/${type}`,
      toFormData(file),
      {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: UPLOAD_TIMEOUT_MS,
      }
    );
  },

  getOrganization: async (
    organizationId: string
  ): Promise<OrganizationVerification> => {
    const { data } = await axiosInstance.get<
      ApiEnvelope<OrganizationVerification>
    >("/api/organizations/onboarding/me/status", {
      headers: organizationHeader(organizationId),
    });
    return unwrapApiData(data);
  },

  uploadOrganizationDocument: async (
    organizationId: string,
    type: string,
    file: File
  ): Promise<void> => {
    await axiosInstance.post(
      `/api/organizations/onboarding/me/documents/${type}`,
      toFormData(file),
      {
        headers: {
          ...organizationHeader(organizationId),
          "Content-Type": "multipart/form-data",
        },
        timeout: UPLOAD_TIMEOUT_MS,
      }
    );
  },

  submitOrganization: async (organizationId: string): Promise<void> => {
    await axiosInstance.post(
      "/api/organizations/onboarding/me/submit",
      undefined,
      { headers: organizationHeader(organizationId) }
    );
  },
};
