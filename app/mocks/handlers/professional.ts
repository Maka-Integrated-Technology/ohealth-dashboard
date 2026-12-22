import { delay, http, HttpResponse } from "msw";
import { format } from "date-fns";
import { updateMockAccount } from "~/mocks/accounts";
import type { Specialization } from "~/features/professional-onboarding/types";
import type {
  ProfessionalDashboard,
  ProfessionalDashboardAppointment,
  ProfessionalDashboardProfile,
} from "~/features/professional-dashboard/types";

const MOCK_NETWORK_DELAY_MS = 500;
const SPECIALIZATIONS: Specialization[] = [
  "General Doctor",
  "Nurse",
  "Nutritionist",
  "Counsellor",
];
const now = new Date().toISOString();

const profile: ProfessionalDashboardProfile = {
  id: "pro-001",
  user_id: "account-hcp-001",
  speciality_id: "speciality-1",
  speciality: "General Doctor",
  years_of_experience: 8,
  consultation_fee: 0,
  consultation_type: "both",
  verification_status: "verified",
  profile_setup_completed: true,
  is_available: true,
  created_at: now,
  updated_at: now,
};

const details = {
  license_number: "MDCN/12345",
  about: "",
  image: null as string | null,
};

const setup = {
  verified: true,
  set_availability: false,
  add_profile_photo: false,
  add_description: false,
  completed: false,
};

function appointment(
  id: string,
  patientName: string,
  time: string,
  status: ProfessionalDashboardAppointment["status"],
  type: ProfessionalDashboardAppointment["consultation_type"]
): ProfessionalDashboardAppointment {
  return {
    id,
    patient_id: `patient-${id}`,
    patient_name: patientName,
    professional_id: profile.id,
    booking_date: format(new Date(), "yyyy-MM-dd"),
    booking_time: time,
    consultation_type: type,
    amount: 15000,
    status,
    is_paid: true,
    created_at: now,
  };
}

const appointments = [
  appointment("apt-101", "John Adam", "09:00:00", "completed", "video"),
  appointment("apt-102", "Alice Brown", "23:00:00", "confirmed", "video"),
  appointment("apt-103", "Grace Hall", "23:30:00", "pending", "chat"),
];

function setAppointmentStatus(
  id: unknown,
  status: ProfessionalDashboardAppointment["status"]
) {
  const match = appointments.find((item) => item.id === id);
  if (!match) return new HttpResponse(null, { status: 404 });
  match.status = status;
  return HttpResponse.json({ data: match });
}

export const professionalHandlers = [
  http.get("/api/professionals/me", async () => {
    await delay(MOCK_NETWORK_DELAY_MS);
    return HttpResponse.json({
      data: { profile: { ...profile, ...details }, setup },
    });
  }),

  http.get("/api/professionals/me/dashboard", async ({ request }) => {
    await delay(MOCK_NETWORK_DELAY_MS);
    const today = appointments.filter(
      (item) => item.status === "confirmed" || item.status === "completed"
    );
    const confirmed = today.filter((item) => item.status === "confirmed");
    const requests = appointments.filter((item) => item.status === "pending");
    const dashboard: ProfessionalDashboard = {
      date: new URL(request.url).searchParams.get("date") ?? "",
      profile,
      stats: {
        patients: 24,
        patient_growth_percent: 12,
        todays_appointments: today.length,
        completed_todays_appointments: today.length - confirmed.length,
        remaining_todays_appointments: confirmed.length,
        pending_appointments: requests.length,
        pending_appointments_tomorrow: 0,
      },
      todays_appointments: today,
      appointment_requests: requests,
      next_appointment: confirmed[0] ?? null,
      activities: [
        {
          title: "Consultation completed",
          message: "Your consultation with John Adam has ended.",
          occurred_at: now,
        },
      ],
      setup,
    };
    return HttpResponse.json({ data: dashboard });
  }),

  http.patch("/api/professionals/me/bookings/:id/accept", ({ params }) =>
    setAppointmentStatus(params.id, "confirmed")
  ),
  http.patch("/api/professionals/me/bookings/:id/reject", ({ params }) =>
    setAppointmentStatus(params.id, "cancelled")
  ),

  http.get("/api/specialities", () =>
    HttpResponse.json({
      data: SPECIALIZATIONS.map((name, index) => ({
        id: `speciality-${index + 1}`,
        name,
      })),
    })
  ),
  http.post("/api/auth/me/profile-photo", async () => {
    await delay(MOCK_NETWORK_DELAY_MS);
    setup.add_profile_photo = true;
    return HttpResponse.json({ data: null });
  }),
  http.patch("/api/auth/me", async ({ request }) => {
    const body = (await request.json()) as {
      first_name?: string;
      last_name?: string;
      phone?: string;
    };
    updateMockAccount(({ account }) => {
      account.first_name = body.first_name ?? account.first_name;
      account.last_name = body.last_name ?? account.last_name;
      account.profile.phone = body.phone ?? account.profile.phone;
    });
    return HttpResponse.json({ data: null });
  }),
  http.put("/api/professionals/me/profile", async ({ request }) => {
    const { license_number, about, ...changes } = (await request.json()) as {
      license_number: string;
      about?: string;
    } & Partial<ProfessionalDashboardProfile>;
    Object.assign(details, { license_number, about: about ?? details.about });
    Object.assign(profile, changes);
    const match = Number(profile.speciality_id.split("-")[1]) - 1;
    profile.speciality = SPECIALIZATIONS[match] ?? profile.speciality;
    setup.add_description = Boolean(details.about);
    await delay(MOCK_NETWORK_DELAY_MS);
    return HttpResponse.json({ data: { profile } });
  }),
];
