import axiosInstance from "~/lib/config/axios";
import { unwrapApiData, type ApiEnvelope } from "~/lib/utils/api-response";
import type {
  AccountSession,
  MfaEnrollment,
  NotificationSettings,
  ProfessionalProfile,
} from "./types";

export interface UpdateProfessionalAccountParams {
  account: { first_name: string; last_name: string };
  profile: Pick<
    ProfessionalProfile,
    | "speciality_id"
    | "license_number"
    | "years_of_experience"
    | "consultation_type"
    | "consultation_fee"
  > & { about: string };
}

/** Renews an expired session first, so a 401 can only mean a wrong proof. */
async function postWithProof<T>(url: string, body: object): Promise<T> {
  await axiosInstance.get("/api/auth/sessions");
  const { data } = await axiosInstance.post<ApiEnvelope<T>>(url, body, {
    skipAuthRefresh: true,
  });
  return unwrapApiData(data);
}

export const accountApi = {
  changePassword: async (body: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> => {
    await postWithProof("/api/auth/change-password", body);
  },

  beginMfa: (password: string): Promise<MfaEnrollment> =>
    postWithProof("/api/auth/2fa/enable", { password }),
  confirmMfa: async (code: string): Promise<string[]> => {
    const { recovery_codes } = await postWithProof<{
      recovery_codes: string[];
    }>("/api/auth/2fa/confirm", { code });
    return recovery_codes;
  },
  disableMfa: async (body: {
    password: string;
    code: string;
  }): Promise<void> => {
    await postWithProof("/api/auth/2fa/disable", body);
  },

  sessions: async (): Promise<AccountSession[]> => {
    const { data } =
      await axiosInstance.get<ApiEnvelope<AccountSession[]>>(
        "/api/auth/sessions"
      );
    return unwrapApiData(data);
  },
  revokeSessions: async (ids: string[]): Promise<void> => {
    await Promise.all(
      ids.map((session_id) =>
        axiosInstance.post("/api/auth/sessions/revoke", { session_id })
      )
    );
  },

  professionalProfile: async (): Promise<ProfessionalProfile | null> => {
    const { data } = await axiosInstance.get<
      ApiEnvelope<{ profile: ProfessionalProfile | null }>
    >("/api/professionals/me");
    return unwrapApiData(data).profile;
  },
  specialities: async (): Promise<{ id: string; name: string }[]> => {
    const { data } =
      await axiosInstance.get<ApiEnvelope<{ id: string; name: string }[]>>(
        "/api/specialities"
      );
    return unwrapApiData(data);
  },
  updateProfessional: async ({
    account,
    profile,
  }: UpdateProfessionalAccountParams): Promise<void> => {
    await axiosInstance.patch("/api/auth/me/professional-profile", account);
    await axiosInstance.put("/api/professionals/me/profile", profile);
  },
  uploadPhoto: async (file: File): Promise<void> => {
    const body = new FormData();
    body.append("file", file);
    await axiosInstance.post("/api/auth/me/profile-photo", body, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 60_000,
    });
  },

  // The backend has no endpoints for the two features below yet.
  notificationSettings: async (): Promise<NotificationSettings> => {
    const { data } = await axiosInstance.get<ApiEnvelope<NotificationSettings>>(
      "/api/auth/me/notification-preferences"
    );
    return unwrapApiData(data);
  },
  updateNotificationSettings: async (
    body: NotificationSettings
  ): Promise<void> => {
    await axiosInstance.put("/api/auth/me/notification-preferences", body);
  },
  deleteAccount: async (): Promise<void> => {
    await axiosInstance.delete("/api/auth/me");
  },
};
