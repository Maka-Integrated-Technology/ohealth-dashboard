import type { AccountContext } from "./account-context";
import { resolvePostAuthRoute as resolve } from "./resolve-post-auth-route";

export function resolvePostAuthRoute(context: AccountContext): string {
  return resolve(context).path;
}

export function routeIsAllowed(
  _pathname: string,
  _context: AccountContext
): boolean {
  return true;
}
