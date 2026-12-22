import {
  CAPABILITY,
  type AccountContext,
  type OrganizationType,
} from "./account-context";

export const ROLE_BASE = {
  professional: "/pro",
  pharmacy: "/pharmacy",
  laboratory: "/lab",
  hospital: "/hospital",
  patient: "/patient",
  admin: "/admin",
  onboarding: "/onboarding",
  noAccess: "/account/no-access",
} as const;
export const ORG_BASE = {
  pharmacy: ROLE_BASE.pharmacy,
  laboratory: ROLE_BASE.laboratory,
  hospital: ROLE_BASE.hospital,
} as const;
export type RouteReason =
  | "admin"
  | "professional-onboarding"
  | "professional-dashboard"
  | "organization-onboarding"
  | "organization-dashboard"
  | "patient-home"
  | "no-usable-context";
export interface ResolvedRoute {
  path: string;
  reason: RouteReason;
}

type Membership = AccountContext["memberships"][number];

/** The membership the account is working in, optionally limited to one type. */
export function findMembership(
  ctx: AccountContext,
  type?: OrganizationType
): Membership | undefined {
  const memberships = ctx.memberships.filter(
    (m) =>
      m.status === "active" &&
      m.organization_is_active &&
      (!type || m.organization_type === type)
  );
  return (
    memberships.find((m) => m.organization_id === ctx.active_organization_id) ??
    memberships[0]
  );
}

export function isActiveProfessional(ctx: AccountContext): boolean {
  return ctx.personas.some(
    (p) => p.type === "healthcare_professional" && p.is_active
  );
}

export function resolvePostAuthRoute(ctx: AccountContext): ResolvedRoute {
  if (ctx.capabilities.includes(CAPABILITY.PLATFORM_ADMIN))
    return { path: ROLE_BASE.admin, reason: "admin" };
  const membership = findMembership(ctx);
  if (membership)
    return membership.organization_verification_status === "pending"
      ? { path: ROLE_BASE.onboarding, reason: "organization-onboarding" }
      : {
          path: ORG_BASE[membership.organization_type],
          reason: "organization-dashboard",
        };
  // The dashboard itself shows the under-review and rejected states.
  if (isActiveProfessional(ctx))
    return ctx.professional
      ? { path: ROLE_BASE.professional, reason: "professional-dashboard" }
      : { path: ROLE_BASE.onboarding, reason: "professional-onboarding" };
  if (ctx.personas.some((p) => p.type === "patient" && p.is_active))
    return { path: ROLE_BASE.patient, reason: "patient-home" };
  return { path: ROLE_BASE.noAccess, reason: "no-usable-context" };
}

export function listContextOptions(ctx: AccountContext) {
  const options: { key: string; label: string; path: string }[] = [];
  if (
    ctx.personas.some(
      (p) => p.type === "healthcare_professional" && p.is_active
    )
  )
    options.push({
      key: "professional",
      label: "Healthcare Professional",
      path: ROLE_BASE.professional,
    });
  if (ctx.personas.some((p) => p.type === "patient" && p.is_active))
    options.push({ key: "patient", label: "Patient", path: ROLE_BASE.patient });
  for (const m of ctx.memberships.filter(
    (item) => item.status === "active" && item.organization_is_active
  ))
    options.push({
      key: `org:${m.organization_id}`,
      label: m.organization_name,
      path: ORG_BASE[m.organization_type],
    });
  return options;
}

export function canAccessBase(ctx: AccountContext, base: string): boolean {
  return listContextOptions(ctx).some((option) => option.path === base);
}
