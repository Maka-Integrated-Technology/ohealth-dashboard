# Progress

Snapshot of what's built, what's mocked, and what's still ahead. Update this
file as work lands — it's meant to be the quick "where are we" reference
rather than a full changelog.

## Status by dashboard

| Surface                       | Status               | Notes                                                                                                            |
| ----------------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Medical Professional (`/pro`) | Built                | Dashboard, appointments, consultation, patients, earnings, availability, settings.                               |
| Pharmacy (`/pharmacy`)        | Built on mocks       | Medicines, prescriptions, orders, earnings, notifications, reports, profile, settings. No backend endpoints yet. |
| Laboratory (`/lab`)           | Built on sample data | All pages; account security uses the auth API.                                                                   |
| Hospital (`/hospital`)        | Built on sample data | All sections; account security uses the auth API.                                                                |

## Medical Professional dashboard — what's built

- **Next Appointment card** — patient identity, Age/Sex/Last
  Appointment/Date Registered, Join Consultation action, mailto link. Has its
  own loading skeleton, empty state, and error state.
- **Today's Appointments**, **Appointment
  Requests** (accept/reject), **Stats Cards**, **Activity Feed**, **Header**
  — all wired to TanStack Query hooks in `app/features/appointments/`, each
  with its own skeleton/empty/error states.
- Accept/reject on a request invalidates the requests and appointments
  queries so the lists stay in sync without a manual refetch.

## Backend integration

Auth, onboarding and account security call the real API contract (`/docs-json`
on the backend). Things to know when running against it:

- Set `VITE_ENABLE_MSW=false`, `VITE_API_BASE_URL` and `VITE_GOOGLE_CLIENT_ID`.
- The backend needs `AUTH_BROWSER_SESSION_ENABLED=true` and the dashboard's exact
  origin in `CORS_ORIGINS`; otherwise `/api/auth/browser/*` answers 503 or 403.
- `AUTH_RECOVERY_CONTINUATION_URL` must point at the dashboard's
  `/reset-password`: the reset email is the only place the challenge ID is sent.
- Organization owners and admins must turn on two-factor before the backend
  accepts documents, so onboarding asks for it first.
- No endpoint accepts a personal phone number, so those fields are not saved.
- `PUT /api/professionals/me/profile` refuses professionals who have no profile
  yet, which blocks their onboarding until the backend is fixed.

In dev, **MSW** (`app/mocks/handlers/`) serves the API. These features have no
backend endpoint yet and work only against mocks or sample data: all pharmacy
features, laboratory and hospital records, appointment rescheduling, saving
prescriptions / lab requests / follow-ups from a consultation, notification
preferences, account deletion, login history, live video and chat attachments.

Mock endpoints now include an artificial ~700ms delay (`MOCK_NETWORK_DELAY_MS`
in `app/mocks/handlers/appointments.ts`) so skeleton loaders are actually
visible locally instead of resolving instantly — this mirrors what a real
network round-trip will look like.

## Recent fixes

- Widened the gap between the patient identity block and the Age/Sex info
  grid on the Next Appointment card to match design.
- Added mock network delay (above) so skeleton loading states are visible
  during local development.

## Known gaps / next up

- Backend endpoints for the mock-only features listed above.
