import { delay, http, HttpResponse } from "msw";
import type {
  AccountContext,
  AuthChallenge,
  BrowserSession,
  MfaChallenge,
} from "~/features/auth/types";

const MOCK_DELAY_MS = 220;
const accessToken = "mock-access-token";
const refreshHeaders = {
  "Set-Cookie":
    "__Host-ohealth_refresh=mock-refresh; Path=/; HttpOnly; Secure; SameSite=Strict",
};

const professionalContext: AccountContext = {
  active_organization_id: null,
  account: {
    id: "account-hcp-001",
    email: "demo@ohealth.test",
    first_name: "Demo",
    last_name: "Professional",
    status: "active",
    email_verified: true,
    created_at: new Date().toISOString(),
    profile: {
      middle_name: null,
      gender: null,
      dob: null,
      phone: null,
      country: null,
      image: null,
      updated_at: new Date().toISOString(),
    },
  },
  personas: [{ type: "healthcare_professional", is_active: true }],
  professional: {
    verification_status: "verified",
    profile_setup_completed: true,
    is_active: true,
  },
  memberships: [],
  capabilities: ["persona.professional", "professional.operational"],
  session: {
    id: "mock-session",
    expires_at: new Date(Date.now() + 900000).toISOString(),
    last_used_at: null,
  },
};

function challenge(kind: "signup" | "login" | "recovery"): AuthChallenge {
  return {
    challenge_id: `mock-${kind}-challenge`,
    challenge_kind: kind,
    email: "demo@ohealth.test",
    expires_in_seconds: 600,
    flow_expires_in_seconds: 1800,
    resend_after_seconds: 60,
    attempts_remaining: 5,
    replacements_remaining: 5,
  };
}

function session(): BrowserSession {
  return { access_token: accessToken, expires_in_seconds: 900 };
}

export const authHandlers = [
  http.get("/api/auth/registration/bootstrap", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({
      data: {
        intents: [
          { intent: "patient", label: "Patient" },
          {
            intent: "healthcare_professional",
            label: "Healthcare Professional",
          },
          { intent: "pharmacy", label: "Pharmacy" },
          { intent: "laboratory", label: "Laboratory" },
          { intent: "hospital", label: "Hospital" },
        ],
        terms: { document_type: "terms", version: "2026-01" },
        privacy: { document_type: "privacy", version: "2026-01" },
      },
    });
  }),

  http.post("/api/auth/signup", async ({ request }) => {
    await delay(MOCK_DELAY_MS);
    const body = (await request.json()) as { email?: string };
    return HttpResponse.json({
      data: { ...challenge("signup"), email: body.email },
    });
  }),

  http.post("/api/auth/browser/verify", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(
      { data: { ...session(), account_context: professionalContext } },
      { headers: refreshHeaders }
    );
  }),

  http.post("/api/auth/verify/resend", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({ data: challenge("signup") });
  }),

  http.post("/api/auth/login", async ({ request }) => {
    await delay(MOCK_DELAY_MS);
    const body = (await request.json()) as { email?: string };
    if (body.email?.includes("mfa")) {
      const result: MfaChallenge = {
        mfa_challenge_id: "mock-mfa-challenge",
        methods: ["totp", "recovery_code"],
        expires_in_seconds: 600,
      };
      return HttpResponse.json({ data: result });
    }
    return HttpResponse.json({
      data: { ...challenge("login"), email: body.email },
    });
  }),

  http.post("/api/auth/browser/login/verify", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(
      { data: { ...session(), account_context: professionalContext } },
      { headers: refreshHeaders }
    );
  }),

  http.post("/api/auth/login/resend", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({ data: challenge("login") });
  }),

  http.post("/api/auth/browser/login/mfa/verify", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(
      { data: { ...session(), account_context: professionalContext } },
      { headers: refreshHeaders }
    );
  }),

  http.post("/api/auth/forgot-password", async ({ request }) => {
    await delay(MOCK_DELAY_MS);
    const body = (await request.json()) as { email?: string };
    return HttpResponse.json({
      data: { ...challenge("recovery"), email: body.email },
    });
  }),

  http.post("/api/auth/forgot-password/resend", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({ data: challenge("recovery") });
  }),

  http.post("/api/auth/reset-password", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({ data: null });
  }),

  http.post("/api/auth/browser/refresh", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(
      { data: { ...session(), account_context: professionalContext } },
      { headers: refreshHeaders }
    );
  }),

  http.get("/api/auth/me", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({
      data: { address: null, account_context: professionalContext },
    });
  }),

  http.post("/api/auth/browser/logout", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({ data: null });
  }),
];
