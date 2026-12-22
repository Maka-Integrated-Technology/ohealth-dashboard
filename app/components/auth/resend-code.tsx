import { useEffect, useState } from "react";
import { useResendCode } from "~/features/auth/hooks";
import { readFlowState } from "~/lib/auth/flow-state";

const DEFAULT_WAIT_SECONDS = 60;

function waitSeconds() {
  return readFlowState()?.resendAfterSeconds ?? DEFAULT_WAIT_SECONDS;
}

export function ResendCode({ onResent }: { onResent: () => void }) {
  const resend = useResendCode();
  const [seconds, setSeconds] = useState(waitSeconds);
  const waiting = seconds > 0;

  useEffect(() => {
    if (!waiting) return;
    const timer = window.setInterval(
      () => setSeconds((current) => Math.max(0, current - 1)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [waiting]);

  return (
    <p className="mt-5 text-sm text-slate-500">
      No code received?{" "}
      <button
        type="button"
        disabled={waiting || resend.isPending}
        onClick={() =>
          resend.mutate(
            {},
            {
              onSuccess: () => {
                setSeconds(waitSeconds());
                onResent();
              },
            }
          )
        }
        className="font-semibold text-blue-700 disabled:text-slate-400"
      >
        {resend.isPending
          ? "Resending…"
          : waiting
            ? `Resend in ${seconds}s`
            : "Resend code"}
      </button>
    </p>
  );
}
