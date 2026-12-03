# Canonical Auth and Profile Migration Handoff

## Purpose

This is the repository-local implementation handoff for dashboard issue
[#97](https://github.com/Maka-Integrated-Technology/ohealth-dashboard/issues/97).
An engineer should be able to start the migration from this file without
reconstructing the backend auth history.

The backend is the only authority for authentication, account state, personas,
memberships, capabilities and professional verification. The dashboard must
consume its generated contract; it must not preserve or recreate retired role,
routing or refresh-token behavior.

## Canonical sources and immutable pins

- Backend handoff merge: [Ohealth-be PR #201](https://github.com/Maka-Integrated-Technology/Ohealth-be/pull/201)
- Backend handoff revision: `746a6e9ac1d8201b681e7b29d6a699debb09cca8`
- Full canonical handoff: [`docs/canonical-auth-profile-consumer-handoff-v1.md`](https://github.com/Maka-Integrated-Technology/Ohealth-be/blob/746a6e9ac1d8201b681e7b29d6a699debb09cca8/docs/canonical-auth-profile-consumer-handoff-v1.md)
- Runtime, OpenAPI and generated-client revision: `eb9decd4f1d736872df8e6f8565cdd2832bab105`
- Package: `@ohealth/api-client@0.1.0`

The documentation merge is newer than the runtime pin because PR #201 changed
documentation only. Do not silently move the runtime pin to a later backend
commit. A reviewed contract upgrade must record new hashes.

| Pinned file                                        | SHA256                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------ |
| `contracts/openapi.json`                           | `7e56fd02b9a58b32aa8f60bc505c1b13950c552301c6af51b73b20b332b61231` |
| `packages/api-client/src/generated/client.ts`      | `e6693b8e6ac68a1846ac963fec1c76c40ea91e711b2310af49ab08672113ec03` |
| `packages/api-client/src/generated/schema.ts`      | `436d470a9fb6e067c17c5ff0e22f21753e9d60bbad54ca9c15160b0b702cf51d` |
| `packages/api-client/src/core/client.ts`           | `5f447bee05198732561f65f21f33eefcd8554d0bb94504c9abc8e75b31a1caa7` |
| `packages/api-client/src/core/types.ts`            | `18f4a91eae6e66ea00d7f488bcfef68209df98f73351b7ac265fe761ee0948d8` |
| `packages/api-client/src/core/api-client-error.ts` | `2a4ecc4e71d03718970bda94677f442432292346dcdefc75b538f739e9c3366f` |
| `packages/api-client/src/index.ts`                 | `8dfc0f505f96dcd1017765475064762fabaf7d540819c176fd4a4c1f039a4821` |
| `packages/api-client/package.json`                 | `2e3fb4c2e6822a950644cb5044adb68fd39c131b4e4cb9fc27c5c102d7810e51` |

## Vendor the generated client

There is no approved private-registry publication in this delivery phase.
Vendor the complete backend-owned `packages/api-client` directory from the
pinned runtime revision into `vendor/ohealth-api-client` in this repository.
Preserve its `src`, `dist`, generated headers, handwritten core, README,
manifest, TypeScript configuration and license metadata. Do not hand-edit files
under `src/generated` or `dist/generated`.

Use a clean backend checkout and verify it before copying:

```bash
git clone https://github.com/Maka-Integrated-Technology/Ohealth-be.git /tmp/ohealth-backend-contract
git -C /tmp/ohealth-backend-contract checkout --detach eb9decd4f1d736872df8e6f8565cdd2832bab105
cd /tmp/ohealth-backend-contract
bash scripts/security/supply-chain-scan.sh
bash scripts/security/supply-chain-scan.test.sh
npm ci --ignore-scripts
npm run contract:check
npm run contract:validate
npm run api-client:check
npm run api-client:test
npm run api-client:build
```

Compare every hash in the table before import. Copy the package into a new,
empty `vendor/ohealth-api-client` directory on the migration branch, then use a
local package dependency:

```json
{
  "dependencies": {
    "@ohealth/api-client": "file:vendor/ohealth-api-client"
  }
}
```

Commit the vendored package, lockfile and this provenance file together. Add a
CI verification script that hashes the vendored canonical files and fails on
unreviewed drift. Never fetch the backend default branch during a production
build, and never regenerate a different client silently inside consumer CI.

## Dashboard implementation scope

Existing issues #74, #77 and #78 and stacked PRs #89, #90 and #91 contain
partial work. PR #89 is the root of that stack. They are implementation input,
not merge-ready proof against the final contract. Reconcile them under #97:

- preserve valid UI and tests;
- replace manual Axios endpoint and response assumptions with generated methods;
- remove retired roles, `routing_target`, `access_level`, direct Google login,
  public activation and readable refresh-token behavior;
- do not merge a later stacked PR before its reviewed base lands;
- close or retarget superseded PRs with an explicit explanation rather than
  duplicating the same auth implementation.

The migration owns these current boundaries:

- `app/routes/auth/sign-up/_sections/sign-up-form.tsx`
- `app/routes/auth/verify-email/_sections/verify-email-form.tsx`
- `app/routes/auth/login/_sections/login-form.tsx`
- `app/routes/mp-dashboard/login/page.tsx`
- `app/routes/mp-dashboard/verify-email/page.tsx`
- `app/features/auth/{api,hooks,types}.ts`
- `app/features/auth/google-sign-in-button.tsx`
- `app/features/profile-setup/{api,hooks,types}.ts`
- `app/lib/auth/session.ts`
- `app/lib/config/axios.ts`

Professional onboarding, credentials, organization administration and product
domain settings remain outside #97.

## Browser transport and state rules

- Keep the access token in memory only.
- Use backend-managed `Secure`, `HttpOnly`, host-only refresh cookies.
- Send browser session requests with `credentials: "include"` and
  `X-OHealth-Client: browser`; never set `Origin` in JavaScript.
- Serialize refresh through one application-wide owner.
- Retry only when failure is proven to occur before dispatch. A missing response
  or 5xx after dispatch may follow committed rotation; clear local auth,
  best-effort logout and require sign-in instead of replaying the cookie.
- Restore after reload with one browser refresh followed by `GET /api/auth/me`.
- Route only from returned account context, personas, memberships, capabilities
  and professional verification state. Client route guards are UX, not backend
  authorization.
- Construct profile-photo upload with browser `File`/`Blob` and `FormData`.
  Let `fetch` set the multipart boundary and fail closed on unsupported media.
- Branch on documented status and `error_code`, never English message text.
- Clear authenticated state on logout, revocation, password change, confirmed
  email change and authoritative session refusal.

## Required evidence

- Generated methods cover registration bootstrap, signup, challenges/resend,
  password and Google sign-in, MFA, browser refresh/logout, `/auth/me`, sessions,
  password/email change, basic patient/professional profile and private photo.
- Tests cover success, coded failures, cooldown, expired/superseded challenges,
  MFA, refresh refusal/replay, definitely-unsent versus ambiguous refresh,
  cleanup and real multipart boundaries.
- No credential, proof, private media or personal data appears in storage,
  logs, telemetry, URLs, fixtures or screenshots.
- Run both supply-chain controls, dependency policy, formatting, lint, typecheck,
  tests and every affected dashboard build.
- The implementation PR links dashboard #97, backend #199, backend #72 and the
  exact backend/runtime hashes. Consumer completion precedes backend #114
  staging validation.

## Completion boundary

Do not close #97 merely because the package is vendored. Completion requires
the repository flows, transport, state cleanup, contract-drift control and
tests above. Do not promote to staging or production until all applicable
consumer migrations are merged and backend #114 records coordinated evidence.
