export type Availability = "in_stock" | "low_stock" | "out_of_stock";

export interface MedicineInput {
  name: string;
  genericName: string;
  manufacturer: string;
  dosageForm: string;
  strength: string;
  price: number;
  quantity: number;
  prescriptionRequired: boolean;
  description: string;
  sideEffects: string;
}

export interface Medicine extends MedicineInput {
  id: string;
  availability: Availability;
  frequency?: string;
  route?: string;
  storage?: string;
}

export interface Paged<T, S = Record<string, number>> {
  records: T[];
  total: number;
  page: number;
  pageSize: number;
  stats: S;
}

export type ListParams = {
  search?: string;
  status?: string;
  type?: string;
  page?: number;
};

export type PrescriptionStatus = "under_review" | "accepted" | "rejected";
export type OrderStatus =
  "new" | "processing" | "ready" | "delivered" | "rejected";
export type Fulfilment = "pickup" | "delivery";

export interface RequestedMedicine {
  name: string;
  genericName: string;
  quantity: string;
  requirement: string;
}

interface PharmacyRequest {
  id: string;
  patient: { name: string; age: number; gender: string; phone: string };
  professional: {
    name: string;
    speciality: string;
    clinic: string;
    phone: string;
  };
  medicines: RequestedMedicine[];
  date: string;
  notes: string;
  rejectionReason?: string;
  clarification?: string;
}

export interface Prescription extends PharmacyRequest {
  status: PrescriptionStatus;
}

export interface Order extends PharmacyRequest {
  status: OrderStatus;
  fulfilment: Fulfilment;
  total: number;
}

export interface PharmacyOverview {
  stats: {
    totalMedicines: number;
    pendingOrders: number;
    prescriptionsFilled: number;
    complianceScore: number;
  };
  recentOrders: Order[];
  inventoryAlerts: Medicine[];
}

export interface PharmacyEarnings {
  total: number;
  pending: number;
  settled: number;
  paidOrders: number;
  settlements: {
    id: string;
    date: string;
    orders: number;
    amount: number;
    status: "completed" | "processing" | "pending";
  }[];
}

export type NotificationCategory =
  | "prescriptions"
  | "orders"
  | "deliveries"
  | "refills"
  | "inventory"
  | "system";

export interface PharmacyNotification {
  id: string;
  title: string;
  message: string;
  reference: string;
  category: NotificationCategory;
  priority?: "high" | "urgent";
  read: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  patient: string;
  topic: "prescriptions" | "orders" | "deliveries" | "support";
  reference: string;
  referenceId?: string;
  status: "awaiting_response" | "open" | "action_needed" | "resolved";
  unread: boolean;
  updatedAt: string;
  messages: { id: string; fromPharmacy: boolean; text: string; at: string }[];
}

export type ReportKind = "sales" | "delivery" | "inventory";

export interface ReportsOverview {
  metrics: { label: string; value: string; change: string; good: boolean }[];
  trend: { date: string; revenue: number; orders: number }[];
  orderMix: { label: string; value: number }[];
  delivery: { label: string; value: number }[];
  inventoryRisk: { label: string; value: number }[];
}

export interface ReportDetail {
  metrics: { label: string; value: string }[];
  statuses: string[];
  columns: { key: string; label: string }[];
  rows: Record<string, string>[];
}

export interface OperatingDay {
  day: string;
  open: boolean;
  from: string;
  to: string;
}

export interface DeliveryZone {
  id: string;
  name: string;
  area: string;
  fee: number;
  window: string;
  active: boolean;
}

export interface NotificationPreference {
  group: string;
  inApp: boolean;
  email: boolean;
  sms: boolean;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "active" | "invited";
  lastActive: string;
}

export interface LoginEvent {
  id: string;
  at: string;
  account: string;
  device: string;
  location: string;
  result: "successful" | "mfa_verified" | "failed";
  ip: string;
}

export interface PharmacySettings {
  name: string;
  description: string;
  address: string;
  region: string;
  deliveryCoverage: string;
  registrationNumber: string;
  licenseNumber: string;
  businessEmail: string;
  businessPhone: string;
  supportEmail: string;
  supportPhone: string;
  website: string;
  services: string[];
  hours: OperatingDay[];
  zones: DeliveryZone[];
  preferences: NotificationPreference[];
  settlement: {
    bank: string;
    accountName: string;
    accountLast4: string;
    schedule: string;
    lastAmount: number;
    lastDate: string;
  };
  staff: StaffMember[];
  logins: LoginEvent[];
}
