import { useRef, type ChangeEvent, type ClipboardEvent } from "react";
import { cn } from "~/lib/utils/helpers";

export function OtpInput({
  value,
  onChange,
  disabled,
  invalid,
  length = 6,
  "aria-label": ariaLabel = "Verification code",
}: {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  invalid?: boolean;
  length?: number;
  "aria-label"?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const digits = value.replace(/\D/g, "").slice(0, length);
  const normalize = (input: string) =>
    onChange(input.replace(/\D/g, "").slice(0, length));
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    normalize(event.target.value);
  }
  function handlePaste(event: ClipboardEvent<HTMLInputElement>) {
    event.preventDefault();
    normalize(event.clipboardData.getData("text"));
  }
  return (
    <div className="relative" onClick={() => ref.current?.focus()}>
      <input
        ref={ref}
        value={digits}
        onChange={handleChange}
        onPaste={handlePaste}
        disabled={disabled}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        aria-label={ariaLabel}
        aria-invalid={invalid}
        className="absolute inset-0 z-10 h-full w-full cursor-text opacity-0"
      />
      <div className="flex justify-between gap-1.5 sm:gap-2" aria-hidden>
        {Array.from({ length }, (_, index) => (
          <div
            key={index}
            className={cn(
              "flex h-12 min-w-0 flex-1 items-center justify-center rounded-xl border text-lg font-semibold",
              invalid ? "border-red-400" : "border-slate-200",
              index === digits.length &&
                !disabled &&
                "border-blue-500 ring-2 ring-blue-500/20"
            )}
          >
            {digits[index] ?? ""}
          </div>
        ))}
      </div>
    </div>
  );
}
