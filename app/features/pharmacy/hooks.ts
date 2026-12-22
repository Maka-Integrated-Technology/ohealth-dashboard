import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { handleApiError } from "~/lib/utils/error-handler";
import { QUERY_KEYS } from "~/lib/utils/query-keys";
import { notifySuccess } from "~/lib/utils/toast";
import { pharmacyApi } from "./api";
import type { ListParams, ReportKind } from "./types";

const KEYS = QUERY_KEYS.pharmacy;

// The app default never refetches on mount, which would hide changes made on
// another pharmacy page.
const options = { refetchOnMount: true } as const;
const listOptions = { ...options, placeholderData: keepPreviousData } as const;

export const usePharmacyOverview = () =>
  useQuery({
    queryKey: KEYS.overview(),
    queryFn: pharmacyApi.overview,
    ...options,
  });

export const useMedicines = (params: ListParams) =>
  useQuery({
    queryKey: KEYS.medicines(params),
    queryFn: () => pharmacyApi.medicines(params),
    ...listOptions,
  });

export const usePrescriptions = (params: ListParams) =>
  useQuery({
    queryKey: KEYS.prescriptions(params),
    queryFn: () => pharmacyApi.prescriptions(params),
    ...listOptions,
  });

export const usePrescription = (id = "") =>
  useQuery({
    queryKey: KEYS.prescription(id),
    queryFn: () => pharmacyApi.prescription(id),
    enabled: Boolean(id),
    ...options,
  });

export const useOrders = (params: ListParams) =>
  useQuery({
    queryKey: KEYS.orders(params),
    queryFn: () => pharmacyApi.orders(params),
    ...listOptions,
  });

export const useOrder = (id = "") =>
  useQuery({
    queryKey: KEYS.order(id),
    queryFn: () => pharmacyApi.order(id),
    enabled: Boolean(id),
    ...options,
  });

export const usePharmacyEarnings = () =>
  useQuery({
    queryKey: KEYS.earnings(),
    queryFn: pharmacyApi.earnings,
    ...options,
  });

export const usePharmacyNotifications = () =>
  useQuery({
    queryKey: KEYS.notifications(),
    queryFn: pharmacyApi.notifications,
    ...options,
  });

export const useConversations = () =>
  useQuery({
    queryKey: KEYS.conversations(),
    queryFn: pharmacyApi.conversations,
    ...options,
  });

export const useReports = (period: string) =>
  useQuery({
    queryKey: KEYS.reports(period),
    queryFn: () => pharmacyApi.reports(period),
    ...listOptions,
  });

export const useReport = (kind: ReportKind, period: string) =>
  useQuery({
    queryKey: KEYS.report(kind, period),
    queryFn: () => pharmacyApi.report(kind, period),
    ...options,
  });

export const usePharmacySettings = () =>
  useQuery({
    queryKey: KEYS.settings(),
    queryFn: pharmacyApi.settings,
    ...options,
  });

function usePharmacyMutation<T>(
  mutationFn: (variables: T) => Promise<void>,
  successMessage?: string
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: KEYS.all });
      if (successMessage) notifySuccess({ message: successMessage });
    },
    onError: (error) => handleApiError(error),
  });
}

export const useSaveMedicine = () =>
  usePharmacyMutation(pharmacyApi.saveMedicine, "Medicine saved");
export const useDeleteMedicine = () =>
  usePharmacyMutation(pharmacyApi.deleteMedicine, "Medicine deleted");
export const useUpdatePrescription = () =>
  usePharmacyMutation(pharmacyApi.updatePrescription, "Prescription updated");
export const useUpdateOrder = () =>
  usePharmacyMutation(pharmacyApi.updateOrder, "Order updated");
export const useMarkNotificationsRead = () =>
  usePharmacyMutation(pharmacyApi.markNotificationsRead);
export const useSendPharmacyMessage = () =>
  usePharmacyMutation(pharmacyApi.sendMessage);
export const useUpdatePharmacySettings = () =>
  usePharmacyMutation(pharmacyApi.updateSettings, "Changes saved");
