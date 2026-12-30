import axiosInstance from "~/lib/config/axios";
import { unwrapApiData, type ApiEnvelope } from "~/lib/utils/api-response";
import type {
  Conversation,
  ListParams,
  Medicine,
  MedicineInput,
  Order,
  OrderStatus,
  Paged,
  PharmacyEarnings,
  PharmacyNotification,
  PharmacyOverview,
  PharmacySettings,
  Prescription,
  PrescriptionStatus,
  ReportDetail,
  ReportKind,
  ReportsOverview,
} from "./types";

const BASE = "/api/pharmacy";

async function get<T>(path: string, params?: object): Promise<T> {
  const { data } = await axiosInstance.get<ApiEnvelope<T>>(`${BASE}${path}`, {
    params,
  });
  return unwrapApiData(data);
}

export type RequestUpdate<S> = {
  id: string;
  status?: S;
  rejectionReason?: string;
  clarification?: string;
};

export const pharmacyApi = {
  overview: () => get<PharmacyOverview>("/overview"),
  medicines: (params: ListParams) => get<Paged<Medicine>>("/medicines", params),
  prescriptions: (params: ListParams) =>
    get<Paged<Prescription>>("/prescriptions", params),
  prescription: (id: string) => get<Prescription>(`/prescriptions/${id}`),
  orders: (params: ListParams) => get<Paged<Order>>("/orders", params),
  order: (id: string) => get<Order>(`/orders/${id}`),
  earnings: () => get<PharmacyEarnings>("/earnings"),
  notifications: () => get<PharmacyNotification[]>("/notifications"),
  conversations: () => get<Conversation[]>("/conversations"),
  reports: (period: string) => get<ReportsOverview>("/reports", { period }),
  report: (kind: ReportKind, period: string) =>
    get<ReportDetail>(`/reports/${kind}`, { period }),
  settings: () => get<PharmacySettings>("/settings"),

  saveMedicine: async ({
    id,
    values,
  }: {
    id?: string;
    values: MedicineInput;
  }): Promise<void> => {
    if (id) await axiosInstance.put(`${BASE}/medicines/${id}`, values);
    else await axiosInstance.post(`${BASE}/medicines`, values);
  },
  deleteMedicine: async (id: string): Promise<void> => {
    await axiosInstance.delete(`${BASE}/medicines/${id}`);
  },
  updatePrescription: async ({
    id,
    ...body
  }: RequestUpdate<PrescriptionStatus>): Promise<void> => {
    await axiosInstance.patch(`${BASE}/prescriptions/${id}`, body);
  },
  updateOrder: async ({
    id,
    ...body
  }: RequestUpdate<OrderStatus>): Promise<void> => {
    await axiosInstance.patch(`${BASE}/orders/${id}`, body);
  },
  markNotificationsRead: async (ids: string[]): Promise<void> => {
    await axiosInstance.post(`${BASE}/notifications/read`, { ids });
  },
  sendMessage: async ({
    id,
    text,
  }: {
    id: string;
    text: string;
  }): Promise<void> => {
    await axiosInstance.post(`${BASE}/conversations/${id}/messages`, { text });
  },
  updateSettings: async (values: Partial<PharmacySettings>): Promise<void> => {
    await axiosInstance.patch(`${BASE}/settings`, values);
  },
};
