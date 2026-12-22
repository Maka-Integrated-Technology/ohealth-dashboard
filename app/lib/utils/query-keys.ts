export type SearchParams = {
  [key: string]: string | number | boolean | undefined;
};

export const QUERY_KEYS = {
  example: {
    all: ["example"] as const,
    list: (params: SearchParams) => ["example", "list", params] as const,
    byId: (id: string | number) => ["example", id] as const,
  },
  appointments: {
    all: ["appointments"] as const,
    next: () => ["appointments", "next"] as const,
    today: () => ["appointments", "today"] as const,
    upcoming: () => ["appointments", "upcoming"] as const,
    requests: () => ["appointments", "requests"] as const,
    list: (params: SearchParams) => ["appointments", "list", params] as const,
    consultation: (id: string) => ["appointments", "consultation", id] as const,
  },
  profileSetup: {
    status: () => ["profile-setup", "status"] as const,
  },
  professionalDashboard: {
    byDate: (date: string) => ["professional-dashboard", date] as const,
  },
  reviews: {
    all: ["reviews"] as const,
    byProfessional: (id: string) => ["reviews", "professional", id] as const,
  },
  verification: {
    all: ["verification"] as const,
    professional: () => ["verification", "professional"] as const,
    organization: (id: string) => ["verification", "organization", id] as const,
  },
  auth: {
    mfa: () => ["auth", "mfa"] as const,
    me: () => ["auth", "me"] as const,
  },
  chat: {
    messages: (consultationId: string) =>
      ["chat", "messages", consultationId] as const,
  },
  patients: {
    all: () => ["patients"] as const,
    list: (params: SearchParams) => ["patients", "list", params] as const,
    byId: (id: string) => ["patients", id] as const,
    consultations: (id: string) => ["patients", id, "consultations"] as const,
    notes: (id: string) => ["patients", id, "notes"] as const,
  },
  account: {
    profile: () => ["account", "professional-profile"] as const,
    specialities: () => ["account", "specialities"] as const,
    sessions: () => ["account", "sessions"] as const,
    notifications: () => ["account", "notifications"] as const,
  },
  pharmacy: {
    all: ["pharmacy"] as const,
    overview: () => ["pharmacy", "overview"] as const,
    medicines: (params: SearchParams) =>
      ["pharmacy", "medicines", params] as const,
    prescriptions: (params: SearchParams) =>
      ["pharmacy", "prescriptions", params] as const,
    prescription: (id: string) => ["pharmacy", "prescription", id] as const,
    orders: (params: SearchParams) => ["pharmacy", "orders", params] as const,
    order: (id: string) => ["pharmacy", "order", id] as const,
    earnings: () => ["pharmacy", "earnings"] as const,
    notifications: () => ["pharmacy", "notifications"] as const,
    conversations: () => ["pharmacy", "conversations"] as const,
    reports: (period: string) => ["pharmacy", "reports", period] as const,
    report: (kind: string, period: string) =>
      ["pharmacy", "report", kind, period] as const,
    settings: () => ["pharmacy", "settings"] as const,
  },
  earnings: {
    summary: () => ["earnings", "summary"] as const,
  },
  availability: {
    schedule: () => ["availability", "schedule"] as const,
    appointments: (params: SearchParams) =>
      ["availability", "appointments", params] as const,
  },
};
