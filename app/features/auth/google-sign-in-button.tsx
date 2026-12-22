// app/features/auth/google-sign-in-button.tsx
import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { notifyError } from "~/lib/utils/toast";
import { useGoogleLogin } from "./hooks";

export function GoogleSignInButton() {
  const googleLogin = useGoogleLogin();
  // Google draws the button at a fixed pixel width, so size it to the screen.
  const [width] = useState(() => Math.min(350, window.innerWidth - 48));

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={
          googleLogin.isPending ? "pointer-events-none opacity-60" : ""
        }
      >
        <GoogleLogin
          onSuccess={(credentialResponse) => {
            const idToken = credentialResponse.credential;
            if (!idToken) {
              notifyError({
                message: "Google sign-in failed. Please try again.",
              });
              return;
            }
            googleLogin.mutate({ token: idToken });
          }}
          onError={() => {
            notifyError({
              message: "Google sign-in failed. Please try again.",
            });
          }}
          shape="pill"
          width={String(width)}
          text="continue_with"
        />
      </div>
      {googleLogin.isPending && (
        <p className="text-xs font-medium text-blue-600">Signing you in…</p>
      )}
    </div>
  );
}
