import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { handleApiError } from "~/lib/utils/error-handler";
import { notifySuccess } from "~/lib/utils/toast";
import { QUERY_KEYS } from "~/lib/utils/query-keys";
import { appointmentsApi } from "./api";
import type { GetAppointmentsParams } from "./types";

export function useNextAppointment(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: QUERY_KEYS.appointments.next(),
    queryFn: appointmentsApi.getNext,
    enabled: options?.enabled ?? true,
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useTodayAppointments(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: QUERY_KEYS.appointments.today(),
    queryFn: appointmentsApi.getToday,
    enabled: options?.enabled ?? true,
    staleTime: 60 * 1000,
    refetchInterval: 60 * 1000,
  });
}

export function useUpcomingAppointments() {
  return useQuery({
    queryKey: QUERY_KEYS.appointments.upcoming(),
    queryFn: appointmentsApi.getUpcoming,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAppointmentRequests(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: QUERY_KEYS.appointments.requests(),
    queryFn: appointmentsApi.getRequests,
    enabled: options?.enabled ?? true,
    staleTime: 60 * 1000,
  });
}

export function useAcceptRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: appointmentsApi.acceptRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.appointments.all,
      });
    },
  });
}

export function useRejectRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: appointmentsApi.rejectRequest,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.appointments.requests(),
      });
    },
  });
}

export function useAppointments(params: GetAppointmentsParams) {
  return useQuery({
    queryKey: QUERY_KEYS.appointments.list(params),
    queryFn: () => appointmentsApi.getAppointments(params),
    staleTime: 60 * 1000,
  });
}

export function useCancelAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: appointmentsApi.cancelAppointment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.appointments.all,
      });
    },
  });
}

export function useConsultationDetail(id: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.appointments.consultation(id ?? ""),
    queryFn: () => appointmentsApi.getConsultationById(id as string),
    enabled: Boolean(id),
    staleTime: 5 * 60 * 1000,
  });
}

export function useRescheduleAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: appointmentsApi.rescheduleAppointment,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.appointments.all,
        }),
        queryClient.invalidateQueries({
          queryKey: ["professional-dashboard"],
        }),
      ]);
      notifySuccess({ message: "Appointment rescheduled" });
    },
    onError: (error) => handleApiError(error),
  });
}

export function useSaveConsultationRecord() {
  return useMutation({
    mutationFn: appointmentsApi.saveConsultationRecord,
    onSuccess: () => notifySuccess({ message: "Saved to this consultation" }),
    onError: (error) => handleApiError(error),
  });
}

export function useCompleteAppointment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: appointmentsApi.completeAppointment,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: QUERY_KEYS.appointments.all,
      });
    },
  });
}
