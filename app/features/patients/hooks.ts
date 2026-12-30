import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { handleApiError } from "~/lib/utils/error-handler";
import { notifySuccess } from "~/lib/utils/toast";
import { QUERY_KEYS } from "~/lib/utils/query-keys";
import { patientsApi } from "./api";
import type { GetPatientsParams } from "./types";

export function usePatients(params: GetPatientsParams) {
  return useQuery({
    queryKey: QUERY_KEYS.patients.list(params),
    queryFn: () => patientsApi.getPatients(params),
    staleTime: 60 * 1000,
  });
}

export function useSavePatientNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: patientsApi.saveNote,
    onSuccess: async (_id, { patientId }) => {
      await queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.patients.notes(patientId),
        refetchType: "all",
      });
      notifySuccess({ message: "Note saved" });
    },
    onError: (error) => handleApiError(error),
  });
}

export function usePatientDetail(id: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.patients.byId(id ?? ""),
    queryFn: () => patientsApi.getPatientById(id as string),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}

export function usePatientConsultations(id: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.patients.consultations(id ?? ""),
    queryFn: () => patientsApi.getConsultations(id as string),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}

export function usePatientNotes(id: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.patients.notes(id ?? ""),
    queryFn: () => patientsApi.getNotes(id as string),
    enabled: Boolean(id),
    staleTime: 60 * 1000,
  });
}
