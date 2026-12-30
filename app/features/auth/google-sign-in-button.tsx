import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { ENV_CONFIG } from "~/lib/utils/constants";
import { notifyError } from "~/lib/utils/toast";
import { useGoogleLogin, useGoogleTransaction } from "./hooks";
import type { GoogleSignUpDetails } from "./types";

const notifyFailure = () =>
  notifyError({ message: "Google sign-in failed. Please try again." });

/** Signs in by default; pass `signUp` to create an account instead. */
export function GoogleSignInButton({
  signUp,
}: {
  signUp?: GoogleSignUpDetails;
}) {
  const { data: transaction, isError, refetch } = useGoogleTransaction(signUp);
  const googleLogin = useGoogleLogin();
  // Google draws the button at a fixed pixel width, so size it to the screen.
  const [width] = useState(() => Math.min(350, window.innerWidth - 48));

  if (isError || !ENV_CONFIG.googleClientId)
    return (
      <p className="text-center text-sm text-slate-500">
        Google sign-in isn&apos;t available right now.
      </p>
    );

  return (
    <div className="flex min-h-10 flex-col items-center gap-2">
      {transaction ? (
        <div
          className={
            googleLogin.isPending ? "pointer-events-none opacity-60" : ""
          }
        >
          <GoogleLogin
            // Google reads the nonce only when the button is first drawn.
            key={transaction.transaction_id}
            nonce={transaction.nonce}
            onSuccess={({ credential }) => {
              if (!credential) {
                notifyFailure();
                return;
              }
              googleLogin.mutate(
                {
                  transaction_id: transaction.transaction_id,
                  transaction_token: transaction.transaction_token,
                  id_token: credential,
                },
                { onError: () => void refetch() }
              );
            }}
            onError={notifyFailure}
            shape="pill"
            width={String(width)}
            text="continue_with"
          />
        </div>
      ) : null}
      {googleLogin.isPending && (
        <p className="text-xs font-medium text-blue-600">Signing you in…</p>
      )}
    </div>
  );
}
