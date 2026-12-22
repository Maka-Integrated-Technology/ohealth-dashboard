import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canAccessBase,
  listContextOptions,
  resolvePostAuthRoute,
} from "../../app/features/auth/resolve-post-auth-route";
import type { AccountContext } from "../../app/features/auth/account-context";

function ctx(partial: Partial<AccountContext> = {}): AccountContext {
  return {
    active_organization_id: null,
    account: {
      id: "u1",
      email: "a@b.c",
      first_name: "A",
      last_name: "B",
      status: "active",
      email_verified: true,
      created_at: "",
      profile: {
        middle_name: null,
        gender: null,
        dob: null,
        phone: null,
        country: null,
        image: null,
        updated_at: "",
      },
    },
    personas: [],
    professional: null,
    memberships: [],
    capabilities: [],
    session: { id: "s1", expires_at: "", last_used_at: null },
    ...partial,
  };
}
test("admin wins", () =>
  assert.equal(
    resolvePostAuthRoute(ctx({ capabilities: ["platform.admin"] })).path,
    "/admin"
  ));
test("approved organization routes to its home", () =>
  assert.equal(
    resolvePostAuthRoute(
      ctx({
        memberships: [
          {
            organization_id: "o",
            organization_type: "pharmacy",
            organization_name: "P",
            organization_verification_status: "approved",
            organization_is_active: true,
            role: "owner",
            status: "active",
            permission_overrides: [],
          },
        ],
      })
    ).path,
    "/pharmacy"
  ));
function organization(
  status: AccountContext["memberships"][number]["organization_verification_status"]
) {
  return ctx({
    memberships: [
      {
        organization_id: "o",
        organization_type: "laboratory",
        organization_name: "L",
        organization_verification_status: status,
        organization_is_active: true,
        role: "owner",
        status: "active",
        permission_overrides: [],
      },
    ],
  });
}
test("organization uploads documents before reaching its home", () =>
  assert.equal(
    resolvePostAuthRoute(organization("pending")).path,
    "/onboarding"
  ));
for (const status of ["submitted", "under_review", "rejected"] as const)
  test(`${status} organization routes to its home status page`, () =>
    assert.equal(resolvePostAuthRoute(organization(status)).path, "/lab"));
for (const status of ["pending", "rejected", "verified"] as const)
  test(`${status} professional routes to the dashboard`, () =>
    assert.equal(
      resolvePostAuthRoute(
        ctx({
          personas: [{ type: "healthcare_professional", is_active: true }],
          professional: {
            verification_status: status,
            profile_setup_completed: false,
            is_active: true,
          },
        })
      ).path,
      "/pro"
    ));
test("a role only opens its own area", () => {
  assert.equal(canAccessBase(organization("approved"), "/lab"), true);
  assert.equal(canAccessBase(organization("approved"), "/pro"), false);
});
test("professional without a profile starts onboarding", () =>
  assert.equal(
    resolvePostAuthRoute(
      ctx({ personas: [{ type: "healthcare_professional", is_active: true }] })
    ).reason,
    "professional-onboarding"
  ));
test("patient routes to patient home", () =>
  assert.equal(
    resolvePostAuthRoute(
      ctx({ personas: [{ type: "patient", is_active: true }] })
    ).path,
    "/patient"
  ));
test("empty context is no-access", () =>
  assert.equal(resolvePostAuthRoute(ctx()).path, "/account/no-access"));
test("switcher includes active personas and memberships", () =>
  assert.deepEqual(
    listContextOptions(
      ctx({
        personas: [
          { type: "patient", is_active: true },
          { type: "healthcare_professional", is_active: true },
        ],
      })
    ).map((o) => o.path),
    ["/pro", "/patient"]
  ));
