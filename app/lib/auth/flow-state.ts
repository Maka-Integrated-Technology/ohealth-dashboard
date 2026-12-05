import type { AccountIntent, AuthChallenge } from "~/features/auth/types";

const STORAGE_KEY = "ohealth.auth.flow";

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
    return raw ? (JSON.parse(raw) as AuthFlowState) : {};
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
