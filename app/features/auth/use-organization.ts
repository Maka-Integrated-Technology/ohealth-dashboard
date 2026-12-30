import type { OrganizationType } from "./account-context";
import { useMe } from "./hooks";
import { findMembership } from "./resolve-post-auth-route";

const LABELS: Record<OrganizationType, string> = {
  hospital: "Hospital",
  laboratory: "Laboratory",
  pharmacy: "Pharmacy",
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

/** The signed-in person and the organization whose workspace is open. */
export function useOrganization(type: OrganizationType) {
  const context = useMe().data?.account_context;
  const name =
    (context && findMembership(context, type)?.organization_name) ||
    LABELS[type];
  const userName =
    [context?.account.first_name, context?.account.last_name]
      .filter(Boolean)
      .join(" ") || LABELS[type];
  return { name, userName, initials: initialsOf(userName) };
}
