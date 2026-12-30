import { delay, http, HttpResponse } from "msw";
import {
  activateMockAccount,
  clearMockAccount,
  readMockAccount,
  registerMockAccount,
  signInMockAccount,
} from "~/mocks/accounts";
import type {
  AccountIntent,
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

function challenge(kind: "signup" | "login" | "recovery"): AuthChallenge {
  return {
    challenge_id: `mock-${kind}-challenge`,
    challenge_kind: kind,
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
        terms: { document_type: "terms_of_service", version: "2026-01" },
        privacy: { document_type: "privacy_policy", version: "2026-01" },
      },
    });
  }),

  http.post("/api/auth/signup", async ({ request }) => {
    await delay(MOCK_DELAY_MS);
    const body = (await request.json()) as {
      email: string;
      intent: AccountIntent;
    };
    registerMockAccount(body.email, body.intent);
    return HttpResponse.json({
      data: { ...challenge("signup"), delivery_target: body.email },
    });
  }),

  http.post("/api/auth/browser/verify", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(
      { data: { ...session(), account_context: activateMockAccount() } },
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
    signInMockAccount(body.email);
    if (body.email?.includes("mfa")) {
      const result: MfaChallenge = {
        mfa_challenge_id: "mock-mfa-challenge",
        methods: ["totp", "recovery_code"],
        expires_in_seconds: 600,
      };
      return HttpResponse.json({ data: result });
    }
    return HttpResponse.json({
      data: challenge("login"),
    });
  }),

  http.post("/api/auth/browser/login/verify", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(
      { data: { ...session(), account_context: activateMockAccount() } },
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
      { data: { ...session(), account_context: activateMockAccount() } },
      { headers: refreshHeaders }
    );
  }),

  http.post("/api/auth/forgot-password", async () => {
    await delay(MOCK_DELAY_MS);
    console.info(
      `Mock reset link: /reset-password?challenge_id=${challenge("recovery").challenge_id}`
    );
    return HttpResponse.json({ data: {} }, { status: 202 });
  }),

  http.post("/api/auth/oauth/google/transactions", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({
      data: {
        transaction_id: crypto.randomUUID(),
        transaction_token: "mock-transaction-token",
        nonce: crypto.randomUUID(),
        expires_in_seconds: 300,
      },
    });
  }),

  http.post("/api/auth/browser/oauth/google/complete", async () => {
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json(
      { data: { ...session(), account_context: activateMockAccount() } },
      { headers: refreshHeaders }
    );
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
    if (!readMockAccount()) return new HttpResponse(null, { status: 401 });
    return HttpResponse.json(
      { data: { ...session(), account_context: activateMockAccount() } },
      { headers: refreshHeaders }
    );
  }),

  http.get("/api/auth/me", async () => {
    await delay(MOCK_DELAY_MS);
    const context = readMockAccount();
    if (!context) return new HttpResponse(null, { status: 401 });
    return HttpResponse.json({
      data: { address: null, account_context: context },
    });
  }),

  http.post("/api/auth/browser/logout", async () => {
    clearMockAccount();
    await delay(MOCK_DELAY_MS);
    return HttpResponse.json({ data: null });
  }),
];
