import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { handleApiError } from "~/lib/utils/error-handler";
import { QUERY_KEYS } from "~/lib/utils/query-keys";
import { notifySuccess } from "~/lib/utils/toast";
import { accountApi } from "./api";

const KEYS = QUERY_KEYS.account;

export const useChangePassword = () =>
  useMutation({
    mutationFn: accountApi.changePassword,
    onError: (error) => handleApiError(error),
  });

export const useBeginMfa = () =>
  useMutation({
    mutationFn: accountApi.beginMfa,
    onError: (error) => handleApiError(error),
  });

export const useConfirmMfa = () =>
  useMutation({
    mutationFn: accountApi.confirmMfa,
    onError: (error) => handleApiError(error),
  });

export const useDisableMfa = () =>
  useMutation({
    mutationFn: accountApi.disableMfa,
    onSuccess: () =>
      notifySuccess({ message: "Two-factor authentication is off" }),
    onError: (error) => handleApiError(error),
  });

export const useSessions = () =>
  useQuery({
    queryKey: KEYS.sessions(),
    queryFn: accountApi.sessions,
    refetchOnMount: true,
  });

export function useRevokeSessions() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: accountApi.revokeSessions,
    onSuccess: () => notifySuccess({ message: "Signed out" }),
    onError: (error) => handleApiError(error),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: KEYS.sessions() }),
  });
}

export const useProfessionalProfile = () =>
  useQuery({
    queryKey: KEYS.profile(),
    queryFn: accountApi.professionalProfile,
    refetchOnMount: true,
  });

export const useSpecialities = () =>
  useQuery({
    queryKey: KEYS.specialities(),
    queryFn: accountApi.specialities,
  });

function useProfileMutation<T>(
  mutationFn: (variables: T) => Promise<void>,
  message: string
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(
        [
          KEYS.profile(),
          QUERY_KEYS.auth.me(),
          QUERY_KEYS.profileSetup.status(),
        ].map((queryKey) => queryClient.invalidateQueries({ queryKey }))
      );
      notifySuccess({ message });
    },
    onError: (error) => handleApiError(error),
  });
}

export const useUpdateProfessional = () =>
  useProfileMutation(accountApi.updateProfessional, "Profile saved");
export const useUploadPhoto = () =>
  useProfileMutation(accountApi.uploadPhoto, "Photo updated");

export const useNotificationSettings = () =>
  useQuery({
    queryKey: KEYS.notifications(),
    queryFn: accountApi.notificationSettings,
    refetchOnMount: true,
  });

export function useUpdateNotificationSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: accountApi.updateNotificationSettings,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: KEYS.notifications() });
      notifySuccess({ message: "Preferences saved" });
    },
    onError: (error) => handleApiError(error),
  });
}

export const useDeleteAccount = () =>
  useMutation({
    mutationFn: accountApi.deleteAccount,
    onError: (error) => handleApiError(error),
  });
