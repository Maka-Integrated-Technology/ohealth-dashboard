// Browser session state.
//
// The access token is intentionally tab-memory only. The refresh credential is
// issued and rotated by the API in an HttpOnly cookie; JavaScript must never
// read, write, or persist it.

let accessToken: string | null = null;

export function setAccessToken(token: string): void {
  accessToken = token;
}

export function getAccessToken(): string | undefined {
  return accessToken ?? undefined;
}

export function hasSession(): boolean {
  return accessToken !== null;
}

export function clearSession(): void {
  accessToken = null;
}
