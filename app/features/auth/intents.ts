export const SIGNUP_INTENTS = [
  "patient",
  "healthcare_professional",
  "pharmacy",
  "laboratory",
  "hospital",
] as const;

export type SignupIntent = (typeof SIGNUP_INTENTS)[number];
export type OrganizationSignupIntent = Exclude<
  SignupIntent,
  "patient" | "healthcare_professional"
>;

export const SIGNUP_INTENT_LABELS: Record<SignupIntent, string> = {
  patient: "Patient",
  healthcare_professional: "Healthcare Professional",
  pharmacy: "Pharmacy",
  laboratory: "Laboratory",
  hospital: "Hospital",
};

export function isOrganizationIntent(
  intent: SignupIntent
): intent is OrganizationSignupIntent {
  return (
    intent === "pharmacy" || intent === "laboratory" || intent === "hospital"
  );
}
