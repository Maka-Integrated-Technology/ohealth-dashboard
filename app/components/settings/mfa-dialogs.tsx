import { useEffect, useState, type FormEvent } from "react";
import { focusManager } from "@tanstack/react-query";
import { PasswordInput } from "~/components/shared/password-input";
import { Button } from "~/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "~/components/ui/dialog";
import {
  useBeginMfa,
  useConfirmMfa,
  useDisableMfa,
} from "~/features/account/hooks";
import { OtpInput } from "~/features/auth/otp-input";

const CONTENT_CLASS =
  "max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 sm:max-w-md";

function PasswordField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor="mfa-password" className="block text-sm font-medium">
        Password
      </label>
      <PasswordInput
        id="mfa-password"
        autoComplete="current-password"
        className="h-10 pr-10"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

interface MfaDialogProps {
  onClose: () => void;
  /** The backend ends every session once this changes, so sign out here. */
  onChanged: () => void;
}

export function EnableMfaDialog({ onClose, onChanged }: MfaDialogProps) {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const begin = useBeginMfa();
  const confirm = useConfirmMfa();
  const enrollment = begin.data;
  const recoveryCodes = confirm.data;
  const showsCodes = Boolean(recoveryCodes);

  // The session has already ended, so a refetch on returning to the tab would
  // redirect to login and lose the codes before they are saved.
  useEffect(() => {
    if (!showsCodes) return;
    focusManager.setFocused(false);
    return () => focusManager.setFocused(undefined);
  }, [showsCodes]);

  function handlePassword(event: FormEvent) {
    event.preventDefault();
    begin.mutate(password, { onSuccess: () => setPassword("") });
  }

  function handleCode(event: FormEvent) {
    event.preventDefault();
    confirm.mutate(code, { onError: () => setCode("") });
  }

  return (
    <Dialog open onOpenChange={recoveryCodes ? onChanged : onClose}>
      <DialogContent
        className={CONTENT_CLASS}
        onInteractOutside={(event) => event.preventDefault()}
      >
        {recoveryCodes ? (
          <>
            <DialogTitle className="font-semibold">
              Save your recovery codes
            </DialogTitle>
            <DialogDescription>
              Two-factor authentication is on. Each code works once if you lose
              your phone. They will not be shown again. You will then sign in
              again.
            </DialogDescription>
            <ul className="bg-muted grid gap-2 rounded-lg p-4 font-mono text-xs sm:grid-cols-2">
              {recoveryCodes.map((item) => (
                <li key={item} className="break-all">
                  {item}
                </li>
              ))}
            </ul>
            <Button className="h-10" onClick={onChanged}>
              I have saved them
            </Button>
          </>
        ) : enrollment ? (
          <form onSubmit={handleCode} className="space-y-4">
            <DialogTitle className="font-semibold">
              Scan the QR code
            </DialogTitle>
            <DialogDescription>
              Scan it with an authenticator app, then enter the 6-digit code it
              shows.
            </DialogDescription>
            <img
              src={enrollment.qrCodeUrl}
              alt="QR code for your authenticator app"
              className="mx-auto size-44 rounded-lg border bg-white p-2"
            />
            <p className="text-muted-foreground text-center text-xs">
              Can&apos;t scan it? Enter this key:{" "}
              <code className="text-foreground break-all">
                {enrollment.secret}
              </code>
            </p>
            <OtpInput
              value={code}
              onChange={setCode}
              disabled={confirm.isPending}
              invalid={confirm.isError}
            />
            <Button
              type="submit"
              className="h-10 w-full"
              disabled={code.length !== 6}
              isLoading={confirm.isPending}
            >
              Verify
            </Button>
          </form>
        ) : (
          <form onSubmit={handlePassword} className="space-y-4">
            <DialogTitle className="font-semibold">
              Verify your identity
            </DialogTitle>
            <DialogDescription>
              Enter your password to set up two-factor authentication.
            </DialogDescription>
            <PasswordField value={password} onChange={setPassword} />
            <Button
              type="submit"
              className="h-10 w-full"
              disabled={!password}
              isLoading={begin.isPending}
            >
              Continue
            </Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function DisableMfaDialog({ onClose, onChanged }: MfaDialogProps) {
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const { mutate: disableMfa, isPending } = useDisableMfa();

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    disableMfa({ password, code }, { onSuccess: onChanged });
  }

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className={CONTENT_CLASS}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogTitle className="font-semibold">
            Turn off two-factor authentication
          </DialogTitle>
          <DialogDescription>
            Only your password will protect your account. Enter it with a
            current code from your authenticator app.
          </DialogDescription>
          <PasswordField value={password} onChange={setPassword} />
          <OtpInput value={code} onChange={setCode} disabled={isPending} />
          <Button
            type="submit"
            variant="destructive"
            className="h-10 w-full"
            disabled={!password || code.length !== 6}
            isLoading={isPending}
          >
            Turn off
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
