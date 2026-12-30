import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useNavigate } from "react-router";
import { authApi } from "~/features/auth/api";
import { resolvePostAuthRoute } from "~/features/auth/resolve-post-auth-route";
import { QUERY_KEYS } from "~/lib/utils/query-keys";
import { verificationApi } from "./api";
import type { ProfessionalDocumentType } from "./types";

export type DocumentFiles = Record<string, File>;

export function useProfessionalVerification(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.verification.professional(),
    queryFn: verificationApi.getProfessional,
    enabled,
    retry: 1,
  });
}

export function useOrganizationVerification(
  organizationId: string,
  enabled = true
) {
  return useQuery({
    queryKey: QUERY_KEYS.verification.organization(organizationId),
    queryFn: () => verificationApi.getOrganization(organizationId),
    enabled,
    // A 403 means two-factor is still off; asking again will not change that.
    retry: (count, error) =>
      count < 1 && !(isAxiosError(error) && error.response?.status === 403),
  });
}

export function useUploadProfessionalDocuments() {
  return useMutation({
    mutationFn: async (files: DocumentFiles) => {
      for (const [type, file] of Object.entries(files))
        await verificationApi.uploadProfessionalDocument(
          type as ProfessionalDocumentType,
          file
        );
    },
  });
}

export function useSubmitOrganizationDocuments(organizationId: string) {
  return useMutation({
    mutationFn: async (files: DocumentFiles) => {
      for (const [type, file] of Object.entries(files))
        await verificationApi.uploadOrganizationDocument(
          organizationId,
          type,
          file
        );
      await verificationApi.submitOrganization(organizationId);
    },
  });
}

/** Reloads the account and moves to wherever its current status belongs. */
export function useRefreshAccess() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return useMutation({
    mutationFn: async () => {
      const [me] = await Promise.all([
        queryClient.fetchQuery({
          queryKey: QUERY_KEYS.auth.me(),
          queryFn: authApi.me,
          staleTime: 0,
        }),
        queryClient.resetQueries({ queryKey: QUERY_KEYS.verification.all }),
        queryClient.resetQueries({
          queryKey: QUERY_KEYS.profileSetup.status(),
        }),
      ]);
      return me;
    },
    onSuccess: (me) =>
      navigate(resolvePostAuthRoute(me.account_context).path, {
        replace: true,
      }),
  });
}
