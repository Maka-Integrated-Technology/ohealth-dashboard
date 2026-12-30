import type { AccountIntent, AuthChallenge } from "~/features/auth/types";

const STORAGE_KEY = "ohealth.auth.flow";

export type FlowKind = "signup" | "login" | "recovery" | "oauth";

export type FlowState = {
  kind: FlowKind;
  challengeId?: string;
  email?: string;
  deliveryTarget?: string;
  resendAfterSeconds?: number;
  mfaChallengeId?: string;
  transactionId?: string;
  intent?: AccountIntent;
};

export type AuthFlowState = {
  intent?: AccountIntent;
  email?: string;
  challenge?: AuthChallenge;
  returnTo?: string;
};

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function readAuthFlow(): AuthFlowState {
  if (!isBrowser()) return {};
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as AuthFlowState & Partial<FlowState>;
    if (parsed.kind && parsed.challengeId) {
      return {
        intent: parsed.intent,
        email: parsed.email,
        challenge: {
          challenge_id: parsed.challengeId,
          challenge_kind: parsed.kind,
          delivery_target: parsed.deliveryTarget,
          resend_after_seconds: parsed.resendAfterSeconds,
        },
      };
    }
    return parsed;
  } catch {
    return {};
  }
}

export function writeAuthFlow(next: AuthFlowState): void {
  if (isBrowser())
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

export function patchAuthFlow(patch: Partial<AuthFlowState>): AuthFlowState {
  const next = { ...readAuthFlow(), ...patch };
  writeAuthFlow(next);
  return next;
}

export function clearAuthFlow(): void {
  if (isBrowser()) window.sessionStorage.removeItem(STORAGE_KEY);
}

export function writeFlowState(
  kind: FlowKind,
  state: Omit<FlowState, "kind">
): void {
  if (!isBrowser()) return;
  window.sessionStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ kind, ...state })
  );
}

export function readFlowState(kind?: FlowKind): FlowState | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const state = JSON.parse(raw) as FlowState;
    return state.kind && (!kind || state.kind === kind) ? state : null;
  } catch {
    return null;
  }
}

/** Emails link here with the challenge ID; keep it out of the URL. */
function takeChallengeFromUrl(kind: FlowKind): void {
  if (!isBrowser()) return;
  const challengeId = new URLSearchParams(window.location.search).get(
    "challenge_id"
  );
  if (!challengeId) return;
  if (readFlowState(kind)?.challengeId !== challengeId)
    writeFlowState(kind, { challengeId });
  window.history.replaceState(
    window.history.state,
    "",
    window.location.pathname
  );
}

export function readRecoveryFlow(): FlowState | null {
  takeChallengeFromUrl("recovery");
  return readFlowState("recovery");
}

/** Only sign-up emails link to the verification page; login codes do not. */
export function readVerificationFlow(): AuthFlowState {
  takeChallengeFromUrl("signup");
  return readAuthFlow();
}

export function clearFlowState(): void {
  clearAuthFlow();
}
