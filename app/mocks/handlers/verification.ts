import { delay, http, HttpResponse } from "msw";
import { readMockAccount, updateMockAccount } from "~/mocks/accounts";

const MOCK_DELAY_MS = 300;
let uploaded = new Set<string>();

export const verificationHandlers = [
  http.get("/api/professionals/me/verification-status", async () => {
    await delay(MOCK_DELAY_MS);
    const professional = readMockAccount()?.professional;
    if (!professional) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({
      data: {
        professional_id: "pro-001",
        verification_status: professional.verification_status,
        documents_complete: true,
      },
    });
  }),

  http.post(
    "/api/professionals/me/verification-documents/:type",
    async ({ params }) => {
      await delay(MOCK_DELAY_MS);
      uploaded.add(String(params.type));
      if (uploaded.has("professional_license") && uploaded.has("government_id"))
        updateMockAccount((context) => {
          uploaded = new Set();
          context.professional = {
            verification_status: "pending",
            profile_setup_completed: false,
            is_active: true,
          };
        });
      return HttpResponse.json({ data: null });
    }
  ),

  http.get("/api/organizations/onboarding/me/status", async () => {
    await delay(MOCK_DELAY_MS);
    const membership = readMockAccount()?.memberships[0];
    if (!membership) return new HttpResponse(null, { status: 404 });
    const status = membership.organization_verification_status;
    return HttpResponse.json({
      data: {
        organization_id: membership.organization_id,
        verification_status: status,
        rejection_reason:
          status === "rejected" ? "Your operating license has expired." : null,
        updated_at: new Date().toISOString(),
      },
    });
  }),

  http.post("/api/organizations/onboarding/me/documents/:type", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({ data: null });
  }),

  http.post("/api/organizations/onboarding/me/submit", async () => {
    await delay(MOCK_DELAY_MS);
    updateMockAccount((context) => {
      for (const membership of context.memberships)
        membership.organization_verification_status = "submitted";
    });
    return HttpResponse.json({ data: null });
  }),
];
