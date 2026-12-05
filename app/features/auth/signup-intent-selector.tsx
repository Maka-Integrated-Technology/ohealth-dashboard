import { Hospital, Microscope, Pill, UserRound } from "lucide-react";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils/helpers";
import {
  SIGNUP_INTENTS,
  SIGNUP_INTENT_LABELS,
  type SignupIntent,
} from "./intents";

const ICONS = {
  patient: UserRound,
  healthcare_professional: UserRound,
  pharmacy: Pill,
  laboratory: Microscope,
  hospital: Hospital,
} as const;

export function SignupIntentSelector({
  value,
  onChange,
  onContinue,
}: {
  value: SignupIntent;
  onChange: (value: SignupIntent) => void;
  onContinue: () => void;
}) {
  return (
    <div className="w-full text-left">
      <div className="mb-6 text-center">
        <h1 className="text-xl tracking-tight text-slate-900">Join OHealth+</h1>
        <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
          Select how you would like to use OHealth+ to get started.
        </p>
      </div>
      <div
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        role="radiogroup"
        aria-label="Account type selection"
      >
        {SIGNUP_INTENTS.map((intent) => {
          const Icon = ICONS[intent];
          return (
            <button
              key={intent}
              type="button"
              role="radio"
              aria-checked={value === intent}
              onClick={() => onChange(intent)}
              className={cn(
                "relative flex min-h-28 flex-col items-center justify-center rounded-2xl border p-4 text-center transition",
                value === intent
                  ? "border-blue-600 bg-blue-50 ring-2 ring-blue-500/20"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              )}
            >
              <Icon className="mb-2 size-6 text-blue-700" />
              <span className="text-sm font-medium text-slate-900">
                {SIGNUP_INTENT_LABELS[intent]}
              </span>
            </button>
          );
        })}
      </div>
      <Button
        type="button"
        onClick={onContinue}
        className="mt-6 h-12 w-full rounded-xl bg-blue-600 font-semibold hover:bg-blue-700"
      >
        Continue
      </Button>
    </div>
  );
}
