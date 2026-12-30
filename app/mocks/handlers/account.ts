import { subDays } from "date-fns";
import { delay, http, HttpResponse } from "msw";
import type {
  AccountSession,
  NotificationSettings,
} from "~/features/account/types";

async function ok(data: unknown) {
  await delay(250);
  return HttpResponse.json({ data });
}

// A plain square stands in for the backend's QR code.
const QR_CODE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8"><rect width="8" height="8" fill="#fff"/><path d="M1 1h2v2H1zM5 1h2v2H5zM1 5h2v2H1zM4 4h1v1H4zM6 5h1v2H5V6h1z"/></svg>'
)}`;

const expires_at = new Date(Date.now() + 86_400_000).toISOString();
let sessions: AccountSession[] = [0, 1, 3].map((days, index) => ({
  session_id: index ? `mock-session-${index}` : "mock-session",
  created_at: subDays(new Date(), days + 2).toISOString(),
  last_used_at: subDays(new Date(), days).toISOString(),
  expires_at,
}));

let preferences: NotificationSettings = {
  email: true,
  sms: false,
  push: true,
  reminders: false,
};

export const accountHandlers = [
  http.post("/api/auth/change-password", () => ok(null)),
  http.post("/api/auth/2fa/enable", () =>
    ok({
      secret: "JBSWY3DPEHPK3PXP",
      qrCodeUrl: QR_CODE,
      expires_in_seconds: 600,
    })
  ),
  http.post("/api/auth/2fa/confirm", () =>
    ok({
      recovery_codes: Array.from(
        { length: 8 },
        (_, index) => `mock-recovery-code-00${index + 1}`
      ),
    })
  ),
  http.post("/api/auth/2fa/disable", () => ok(null)),

  http.get("/api/auth/sessions", () => ok(sessions)),
  http.post("/api/auth/sessions/revoke", async ({ request }) => {
    const { session_id } = (await request.json()) as { session_id: string };
    sessions = sessions.filter((item) => item.session_id !== session_id);
    return ok(null);
  }),

  http.get("/api/auth/me/notification-preferences", () => ok(preferences)),
  http.put("/api/auth/me/notification-preferences", async ({ request }) => {
    preferences = (await request.json()) as NotificationSettings;
    return ok(null);
  }),
  http.delete("/api/auth/me", () => ok(null)),
];
