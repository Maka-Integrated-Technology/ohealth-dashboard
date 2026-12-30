import { subDays, subHours, subMinutes } from "date-fns";
import { delay, http, HttpResponse } from "msw";
import type {
  Conversation,
  Medicine,
  MedicineInput,
  Order,
  OrderStatus,
  PharmacyNotification,
  PharmacySettings,
  Prescription,
  PrescriptionStatus,
  ReportDetail,
  ReportKind,
} from "~/features/pharmacy/types";

const BASE = "/api/pharmacy";
const PAGE_SIZE = 9;
const now = new Date();
const daysAgo = (days: number) => subDays(now, days).toISOString();

async function ok(data: unknown) {
  await delay(250);
  return HttpResponse.json({ data });
}

const notFound = () =>
  HttpResponse.json({ message: "Record not found." }, { status: 404 });

function availability(quantity: number): Medicine["availability"] {
  if (quantity === 0) return "out_of_stock";
  return quantity <= 20 ? "low_stock" : "in_stock";
}

const CATALOG: [string, string, string, number, number, boolean][] = [
  ["Amoxicillin", "500mg", "Oral Capsule", 4500, 150, true],
  ["Ibuprofen", "400mg", "Oral Tablet", 1800, 240, false],
  ["Metformin", "1000mg", "Oral Tablet", 3200, 8, true],
  ["Lisinopril", "10mg", "Oral Tablet", 5400, 0, true],
  ["Omeprazole", "20mg", "Oral Capsule", 3900, 96, false],
  ["Atorvastatin", "20mg", "Oral Tablet", 7600, 74, true],
  ["Cetirizine", "10mg", "Oral Tablet", 1500, 12, false],
  ["Paracetamol", "500mg", "Oral Tablet", 900, 480, false],
  ["Albuterol Inhaler", "100mcg", "Inhaler", 11200, 0, true],
  ["Vitamin C", "1000mg", "Effervescent Tablet", 2100, 86, false],
  ["Amlodipine", "10mg", "Oral Tablet", 2800, 15, true],
  ["Azithromycin", "500mg", "Oral Tablet", 6200, 60, true],
  ["Loratadine", "10mg", "Oral Tablet", 1700, 130, false],
  ["Artemether", "80mg", "Oral Tablet", 3400, 210, false],
];

let medicines: Medicine[] = CATALOG.map(
  ([name, strength, dosageForm, price, quantity, required], index) => ({
    id: `med-${index + 1}`,
    name: `${name} (${strength})`,
    genericName: name,
    manufacturer: index % 2 ? "Emzor Pharmaceuticals" : "Pfizer",
    dosageForm,
    strength,
    price,
    quantity,
    prescriptionRequired: required,
    description: `${name} is dispensed as ${dosageForm.toLowerCase()} at a strength of ${strength}. Follow the prescriber's directions.`,
    sideEffects:
      "May cause nausea, headache or skin rash. Stop use and contact a pharmacist if symptoms persist.",
    availability: availability(quantity),
    frequency: "Every 8 hours (3x daily)",
    route: "Oral (with or without food)",
    storage: "Store below 25°C. Keep dry and tightly sealed.",
  })
);

const PATIENTS = [
  "Sandra John",
  "Ekwerre Michael",
  "Thomas Jefferson",
  "Anthony Anderson",
  "Mikel Obi",
  "Chioma Chukwuka",
  "Ini Edo",
  "Chris Hemsworth",
  "Michael B. Jordan",
  "Amara Bello",
  "Tunde Bakare",
];
const PRESCRIPTION_STATUSES: PrescriptionStatus[] = [
  "under_review",
  "accepted",
  "under_review",
  "accepted",
  "rejected",
];
const ORDER_STATUSES: OrderStatus[] = [
  "new",
  "processing",
  "delivered",
  "ready",
];

function request(index: number) {
  const medicine = medicines[index % medicines.length]!;
  return {
    patient: {
      name: PATIENTS[index % PATIENTS.length]!,
      age: 24 + index * 3,
      gender: index % 2 ? "Male" : "Female",
      phone: "+234 801 234 5678",
    },
    professional: {
      name: index % 2 ? "Dr. Theophilus Emeka" : "Dr. Chinedu Okafor",
      speciality: "General Practitioner",
      clinic: "Victoria Health Clinic",
      phone: "+234 807 765 4321",
    },
    medicines: [medicine, medicines[7]!].map((item, position) => ({
      name: item.name,
      genericName: item.genericName,
      quantity: position ? "10 units" : "20 units",
      requirement: item.prescriptionRequired
        ? "Prescription required"
        : "Over the counter",
    })),
    date: daysAgo(index),
    notes:
      "Take 1 tablet twice daily after meals. If symptoms persist after 3 days, contact your doctor.",
  };
}

const prescriptions: Prescription[] = PATIENTS.map((_, index) => ({
  ...request(index),
  id: `RX-${2039 - index}`,
  status: PRESCRIPTION_STATUSES[index % PRESCRIPTION_STATUSES.length]!,
}));

const orders: Order[] = PATIENTS.map((_, index) => ({
  ...request(index),
  id: `ORD-${8492 - index}`,
  status: ORDER_STATUSES[index % ORDER_STATUSES.length]!,
  fulfilment: index % 2 ? "delivery" : "pickup",
  total: 8400 + index * 1750,
}));

let notifications: PharmacyNotification[] = (
  [
    [
      "New prescription received",
      "A new prescription requires pharmacist review.",
      "RX-2039",
      "prescriptions",
      "high",
      true,
    ],
    [
      "Payment confirmed",
      "Payment has been confirmed and the order can be prepared.",
      "ORD-8491",
      "orders",
      undefined,
      false,
    ],
    [
      "Delivery failed",
      "The delivery attempt was unsuccessful. Contact details may need review.",
      "ORD-8489",
      "deliveries",
      "urgent",
      false,
    ],
    [
      "Low stock alert",
      "Metformin 1000mg has reached its minimum stock threshold.",
      "Metformin",
      "inventory",
      "high",
      false,
    ],
    [
      "Refill request received",
      "A patient has requested a refill review.",
      "RX-2037",
      "refills",
      undefined,
      true,
    ],
    [
      "Clarification requested",
      "A response is needed before this prescription can proceed.",
      "RX-2035",
      "prescriptions",
      undefined,
      false,
    ],
    [
      "Near-expiry stock alert",
      "Three batches require attention within the next 90 days.",
      "3 products",
      "inventory",
      undefined,
      true,
    ],
    [
      "Order delivered",
      "Delivery was confirmed with patient receipt acknowledgement.",
      "ORD-8490",
      "deliveries",
      undefined,
      true,
    ],
    [
      "License expiry reminder",
      "Your pharmacy license expires in 60 days. Begin renewal soon.",
      "PCN license",
      "system",
      "high",
      false,
    ],
    [
      "Order ready for dispatch",
      "The packed order is awaiting rider assignment.",
      "ORD-8489",
      "orders",
      undefined,
      true,
    ],
    [
      "Compliance alert",
      "An expired inventory record requires documented action.",
      "Inventory",
      "system",
      "urgent",
      false,
    ],
  ] as const
).map(([title, message, reference, category, priority, read], index) => ({
  id: `notification-${index + 1}`,
  title,
  message,
  reference,
  category,
  priority,
  read,
  createdAt: subHours(now, index * 5).toISOString(),
}));

const conversations: Conversation[] = [
  {
    id: "conversation-1",
    patient: "Patient ••• 7824",
    topic: "prescriptions",
    reference: "RX-2039",
    referenceId: "RX-2039",
    status: "awaiting_response",
    unread: true,
    updatedAt: subMinutes(now, 12).toISOString(),
    messages: [
      {
        id: "m1",
        fromPharmacy: true,
        text: "Hello. We need a quick clarification before your prescription can be reviewed. Please confirm the prescribing clinic name.",
        at: subMinutes(now, 30).toISOString(),
      },
      {
        id: "m2",
        fromPharmacy: false,
        text: "It was issued by Greenview Medical Centre.",
        at: subMinutes(now, 14).toISOString(),
      },
      {
        id: "m3",
        fromPharmacy: false,
        text: "Please let me know if you need anything else.",
        at: subMinutes(now, 12).toISOString(),
      },
    ],
  },
  {
    id: "conversation-2",
    patient: "Patient ••• 1403",
    topic: "orders",
    reference: "ORD-8491",
    referenceId: "ORD-8491",
    status: "open",
    unread: false,
    updatedAt: daysAgo(1),
    messages: [
      {
        id: "m1",
        fromPharmacy: true,
        text: "Your payment is confirmed. Your order is now being prepared.",
        at: daysAgo(1),
      },
    ],
  },
  {
    id: "conversation-3",
    patient: "Patient ••• 9931",
    topic: "deliveries",
    reference: "ORD-8489",
    referenceId: "ORD-8489",
    status: "action_needed",
    unread: true,
    updatedAt: daysAgo(2),
    messages: [
      {
        id: "m1",
        fromPharmacy: false,
        text: "Please try after 4 PM today. I will be available.",
        at: daysAgo(2),
      },
    ],
  },
  {
    id: "conversation-4",
    patient: "Patient ••• 3187",
    topic: "support",
    reference: "Support",
    status: "resolved",
    unread: false,
    updatedAt: daysAgo(4),
    messages: [
      {
        id: "m1",
        fromPharmacy: true,
        text: "You are welcome. This conversation is now resolved.",
        at: daysAgo(4),
      },
    ],
  },
];

let settings: PharmacySettings = {
  name: "Demo Pharmacy",
  description:
    "Community pharmacy providing prescription dispensing, wellness support and dependable local delivery.",
  address: "24 Admiralty Way, Lekki Phase 1, Lagos",
  region: "Lagos",
  deliveryCoverage: "Nigeria (Nationwide Delivery)",
  registrationNumber: "RC •••• 1092",
  licenseNumber: "PCN •••• 4821",
  businessEmail: "operations@pharmacy.test",
  businessPhone: "+234 803 555 0182",
  supportEmail: "support@pharmacy.test",
  supportPhone: "+234 809 220 1147",
  website: "www.pharmacy.test",
  services: [
    "Prescription Dispensing",
    "Over-the-Counter Medicines",
    "Medication Counselling",
    "Health Consultations",
    "Pickup Services",
    "Home Medicine Delivery",
  ],
  hours: [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ].map((day) => ({
    day,
    open: day !== "Sunday",
    from: day === "Saturday" ? "09:00" : "08:00",
    to: day === "Saturday" ? "18:00" : "20:00",
  })),
  zones: [
    {
      id: "z1",
      name: "Lekki Core",
      area: "Lekki Phase 1, Ikoyi",
      fee: 1500,
      window: "35–50 min",
      active: true,
    },
    {
      id: "z2",
      name: "Victoria Island",
      area: "Victoria Island, Oniru",
      fee: 1800,
      window: "45–60 min",
      active: true,
    },
    {
      id: "z3",
      name: "Ajah Extension",
      area: "Ajah, Sangotedo",
      fee: 2500,
      window: "60–90 min",
      active: false,
    },
  ],
  preferences: [
    "Prescriptions",
    "Orders & Payments",
    "Deliveries",
    "Refills",
    "Inventory",
    "System",
  ].map((group) => ({ group, inApp: true, email: true, sms: false })),
  settlement: {
    bank: "Access Bank",
    accountName: "Demo Pharmacy",
    accountLast4: "6789",
    schedule: "Every business day",
    lastAmount: 642300,
    lastDate: daysAgo(1),
  },
  staff: [
    {
      id: "s1",
      name: "Amara Bello",
      email: "amara@pharmacy.test",
      role: "Pharmacy Manager",
      status: "active",
      lastActive: "Now",
    },
    {
      id: "s2",
      name: "Dr. Ada Okafor",
      email: "ada@pharmacy.test",
      role: "Superintendent Pharmacist",
      status: "active",
      lastActive: "12 min ago",
    },
    {
      id: "s3",
      name: "Emeka Nwosu",
      email: "emeka@pharmacy.test",
      role: "Inventory Officer",
      status: "active",
      lastActive: "1 hr ago",
    },
    {
      id: "s4",
      name: "Chidinma Eze",
      email: "chidinma@pharmacy.test",
      role: "Pharmacist",
      status: "invited",
      lastActive: "Not yet active",
    },
  ],
  logins: [
    {
      id: "l1",
      at: daysAgo(0),
      account: "Amara Bello",
      device: "MacBook Pro · Chrome",
      location: "Lagos, NG",
      result: "successful",
      ip: "102.•••.14.8",
    },
    {
      id: "l2",
      at: daysAgo(1),
      account: "Dr. Ada Okafor",
      device: "iPhone · Safari",
      location: "Lagos, NG",
      result: "mfa_verified",
      ip: "197.•••.20.4",
    },
    {
      id: "l3",
      at: daysAgo(2),
      account: "Unknown",
      device: "Windows · Edge",
      location: "Abuja, NG",
      result: "failed",
      ip: "41.•••.17.2",
    },
  ],
};

const RATIO: Record<string, number> = { today: 0.04, "7d": 0.25, "90d": 2.9 };

function scaleFor(url: string) {
  const period = new URL(url).searchParams.get("period") ?? "30d";
  const [from, to] = period.split("_");
  if (from && to) {
    const days = (Date.parse(to) - Date.parse(from)) / 86_400_000 + 1;
    return Math.max(0, days / 30);
  }
  return RATIO[period] ?? 1;
}

const count = (value: number, scale: number) =>
  Math.round(value * scale).toLocaleString("en-NG");

function reportDetail(kind: ReportKind, scale: number): ReportDetail {
  if (kind === "sales")
    return {
      metrics: [
        { label: "Total sales", value: `₦${count(37_600_000, scale)}` },
        { label: "Total orders", value: count(1842, scale) },
        { label: "Average order value", value: "₦20,413" },
        { label: "Paid orders", value: count(1706, scale) },
      ],
      statuses: ["Paid", "Processing", "Pending"],
      columns: [
        { key: "id", label: "Order ID" },
        { key: "type", label: "Order type" },
        { key: "date", label: "Order date" },
        { key: "items", label: "Items" },
        { key: "value", label: "Order value" },
        { key: "status", label: "Payment" },
      ],
      rows: orders.slice(0, 8).map((order, index) => ({
        id: order.id,
        type: ["Prescription", "OTC", "Subscription"][index % 3]!,
        date: order.date.slice(0, 10),
        items: String(order.medicines.length),
        value: `₦${order.total.toLocaleString("en-NG")}`,
        status: ["Paid", "Paid", "Processing", "Pending"][index % 4]!,
      })),
    };
  if (kind === "delivery")
    return {
      metrics: [
        { label: "Total deliveries", value: count(1714, scale) },
        { label: "Successful", value: count(1623, scale) },
        { label: "Failed", value: count(38, scale) },
        { label: "Avg. delivery time", value: "41m" },
      ],
      statuses: ["Delivered", "Out for delivery", "Failed"],
      columns: [
        { key: "id", label: "Order ID" },
        { key: "date", label: "Dispatch date" },
        { key: "status", label: "Status" },
        { key: "rider", label: "Assigned rider" },
        { key: "estimated", label: "Estimated time" },
        { key: "actual", label: "Actual time" },
      ],
      rows: orders.slice(0, 8).map((order, index) => ({
        id: order.id,
        date: order.date.slice(0, 10),
        status: ["Out for delivery", "Delivered", "Failed", "Delivered"][
          index % 4
        ]!,
        rider: ["I. Musa", "K. Ade", "T. Obi"][index % 3]!,
        estimated: `${45 - index} min`,
        actual: index % 2 ? `${38 + index} min` : "—",
      })),
    };
  const stockLabel = {
    in_stock: "Healthy",
    low_stock: "Low stock",
    out_of_stock: "Out of stock",
  };
  const withStatus = (status: Medicine["availability"]) =>
    String(medicines.filter((item) => item.availability === status).length);
  return {
    metrics: [
      { label: "Total products", value: String(medicines.length) },
      { label: "Low stock", value: withStatus("low_stock") },
      { label: "Out of stock", value: withStatus("out_of_stock") },
      { label: "Healthy", value: withStatus("in_stock") },
    ],
    statuses: ["Healthy", "Low stock", "Out of stock"],
    columns: [
      { key: "name", label: "Product" },
      { key: "form", label: "Category" },
      { key: "stock", label: "Stock" },
      { key: "status", label: "Status" },
      { key: "price", label: "Unit price" },
    ],
    rows: medicines.map((item) => ({
      name: item.name,
      form: item.dosageForm,
      stock: String(item.quantity),
      status: stockLabel[item.availability],
      price: `₦${item.price.toLocaleString("en-NG")}`,
    })),
  };
}

function paginate<T>(
  url: string,
  records: T[],
  text: (record: T) => string,
  filters: Record<string, (record: T) => string>,
  stats: Record<string, number>
) {
  const params = new URL(url).searchParams;
  const search = (params.get("search") ?? "").toLowerCase();
  const page = Math.max(1, Number(params.get("page")) || 1);
  const matches = records.filter(
    (record) =>
      text(record).toLowerCase().includes(search) &&
      Object.entries(filters).every(([key, read]) => {
        const value = params.get(key);
        return !value || read(record) === value;
      })
  );
  return ok({
    records: matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: matches.length,
    page,
    pageSize: PAGE_SIZE,
    stats,
  });
}

const countBy = <T extends { status: string }>(items: T[], status: string) =>
  items.filter((item) => item.status === status).length;

export const pharmacyHandlers = [
  http.get(`${BASE}/overview`, () =>
    ok({
      stats: {
        totalMedicines: medicines.length,
        pendingOrders: countBy(orders, "new"),
        prescriptionsFilled: countBy(prescriptions, "accepted"),
        complianceScore: 98,
      },
      recentOrders: orders.slice(0, 6),
      inventoryAlerts: medicines
        .filter((item) => item.availability !== "in_stock")
        .slice(0, 4),
    })
  ),

  http.get(`${BASE}/medicines`, ({ request: { url } }) =>
    paginate(
      url,
      medicines,
      (item) => `${item.name} ${item.genericName}`,
      {
        status: (item) => item.availability,
        type: (item) => (item.prescriptionRequired ? "required" : "otc"),
      },
      {
        total: medicines.length,
        alerts: medicines.filter((item) => item.availability !== "in_stock")
          .length,
        required: medicines.filter((item) => item.prescriptionRequired).length,
      }
    )
  ),
  http.post(`${BASE}/medicines`, async ({ request: req }) => {
    const values = (await req.json()) as MedicineInput;
    medicines = [
      {
        ...values,
        id: `med-${Date.now()}`,
        availability: availability(values.quantity),
      },
      ...medicines,
    ];
    return ok(null);
  }),
  http.put(`${BASE}/medicines/:id`, async ({ params, request: req }) => {
    const values = (await req.json()) as MedicineInput;
    medicines = medicines.map((item) =>
      item.id === params.id
        ? { ...item, ...values, availability: availability(values.quantity) }
        : item
    );
    return ok(null);
  }),
  http.delete(`${BASE}/medicines/:id`, ({ params }) => {
    medicines = medicines.filter((item) => item.id !== params.id);
    return ok(null);
  }),

  http.get(`${BASE}/prescriptions`, ({ request: { url } }) =>
    paginate(
      url,
      prescriptions,
      (item) =>
        `${item.id} ${item.patient.name} ${item.professional.name} ${item.medicines[0]?.name}`,
      { status: (item) => item.status },
      {
        total: prescriptions.length,
        awaiting: countBy(prescriptions, "under_review"),
        accepted: countBy(prescriptions, "accepted"),
      }
    )
  ),
  http.get(`${BASE}/orders`, ({ request: { url } }) =>
    paginate(
      url,
      orders,
      (item) => `${item.id} ${item.patient.name} ${item.medicines[0]?.name}`,
      { status: (item) => item.status, type: (item) => item.fulfilment },
      {
        new: countBy(orders, "new"),
        processing: countBy(orders, "processing"),
        ready: countBy(orders, "ready"),
        delivered: countBy(orders, "delivered"),
      }
    )
  ),
  ...[
    { path: "prescriptions", records: prescriptions },
    { path: "orders", records: orders },
  ].flatMap(({ path, records }) => [
    http.get(`${BASE}/${path}/:id`, ({ params }) => {
      const record = records.find((item) => item.id === params.id);
      return record ? ok(record) : notFound();
    }),
    http.patch(`${BASE}/${path}/:id`, async ({ params, request: req }) => {
      const record = records.find((item) => item.id === params.id);
      if (!record) return notFound();
      Object.assign(record, await req.json());
      return ok(null);
    }),
  ]),

  http.get(`${BASE}/earnings`, () =>
    ok({
      total: 37_600_000,
      pending: 842_300,
      settled: 36_757_700,
      paidOrders: 1706,
      settlements: Array.from({ length: 8 }, (_, index) => ({
        id: `SET-${1048 - index}`,
        date: daysAgo(index + 1),
        orders: 34 - index,
        amount: 642_300 - index * 23_500,
        status: index === 0 ? "processing" : "completed",
      })),
    })
  ),

  http.get(`${BASE}/notifications`, () => ok(notifications)),
  http.post(`${BASE}/notifications/read`, async ({ request: req }) => {
    const { ids } = (await req.json()) as { ids: string[] };
    notifications = notifications.map((item) =>
      ids.includes(item.id) ? { ...item, read: true } : item
    );
    return ok(null);
  }),

  http.get(`${BASE}/conversations`, () => ok(conversations)),
  http.post(
    `${BASE}/conversations/:id/messages`,
    async ({ params, request: req }) => {
      const { text } = (await req.json()) as { text: string };
      const conversation = conversations.find((item) => item.id === params.id);
      if (!conversation) return notFound();
      const at = new Date().toISOString();
      conversation.messages = [
        ...conversation.messages,
        { id: `m-${Date.now()}`, fromPharmacy: true, text, at },
      ];
      Object.assign(conversation, {
        updatedAt: at,
        unread: false,
        status: "open",
      });
      return ok(null);
    }
  ),

  http.get(`${BASE}/reports`, ({ request: { url } }) => {
    const scale = scaleFor(url);
    return ok({
      metrics: [
        ["Total orders", count(1842, scale), "+12.4%", true],
        ["Prescription orders", count(1217, scale), "+8.7%", true],
        ["OTC orders", count(625, scale), "+19.2%", true],
        ["Revenue", `₦${count(37_600_000, scale)}`, "+14.8%", true],
        ["Average order value", "₦20,413", "+2.1%", true],
        ["Delivery success", "94.7%", "+1.8%", true],
        ["Prescription approval", "91.8%", "−0.6%", false],
        ["Low stock items", String(countStock("low_stock")), "4 fewer", true],
      ].map(([label, value, change, good]) => ({
        label,
        value,
        change,
        good,
      })),
      trend: Array.from({ length: 7 }, (_, index) => ({
        date: subDays(now, Math.round((6 - index) * 5 * scale)).toISOString(),
        revenue: [2.1, 3.4, 3.1, 4.6, 5.2, 6.4, 6.9][index]! * 1_000_000,
        orders: [120, 190, 176, 254, 288, 342, 361][index]!,
      })),
      orderMix: [
        { label: "Prescription", value: 66 },
        { label: "OTC", value: 27 },
        { label: "Subscription", value: 7 },
      ],
      delivery: [
        { label: "Successful", value: Math.round(1623 * scale) },
        { label: "Failed", value: Math.round(38 * scale) },
        { label: "Pending", value: Math.round(53 * scale) },
      ],
      inventoryRisk: [
        { label: "Low stock", value: countStock("low_stock") },
        { label: "Out of stock", value: countStock("out_of_stock") },
        { label: "Near expiry", value: 3 },
        { label: "Expired", value: 1 },
      ],
    });
  }),
  http.get(`${BASE}/reports/:kind`, ({ params, request: { url } }) =>
    ok(reportDetail(params.kind as ReportKind, scaleFor(url)))
  ),

  http.get(`${BASE}/settings`, () => ok(settings)),
  http.patch(`${BASE}/settings`, async ({ request: req }) => {
    settings = {
      ...settings,
      ...((await req.json()) as Partial<PharmacySettings>),
    };
    return ok(null);
  }),
];

function countStock(status: Medicine["availability"]) {
  return medicines.filter((item) => item.availability === status).length;
}
