import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { FormInput } from "~/components/shared/form-input";
import { Button } from "~/components/ui/button";
import { useChangePassword } from "~/features/account/hooks";
import { useLogout } from "~/features/auth/hooks";
import { newPasswordFields } from "~/features/auth/schemas";
import { notifySuccess } from "~/lib/utils/toast";
import { DisableMfaDialog, EnableMfaDialog } from "./mfa-dialogs";
import { SettingsCard } from "./settings-card";

const schema = Yup.object({
  currentPassword: Yup.string().required("Enter your current password"),
  password: newPasswordFields.password.notOneOf(
    [Yup.ref("currentPassword")],
    "Choose a different password"
  ),
  confirmPassword: newPasswordFields.confirmPassword,
});

export function SecurityPanel() {
  const [mfaDialog, setMfaDialog] = useState<"enable" | "disable" | null>(null);
  const { mutate: changePassword, isPending } = useChangePassword();
  const { mutate: logout } = useLogout();

  const formik = useFormik({
    initialValues: { currentPassword: "", password: "", confirmPassword: "" },
    validationSchema: schema,
    onSubmit: ({ currentPassword, password }) =>
      changePassword(
        { currentPassword, newPassword: password },
        {
          // The backend ends every session when the password changes.
          onSuccess: () => {
            notifySuccess({
              message: "Password changed",
              description: "Sign in again with your new password.",
            });
            logout();
          },
        }
      ),
  });

  return (
    <>
      <SettingsCard
        title="Change password"
        description="You will be signed out on every device after changing it."
      >
        <form
          noValidate
          onSubmit={formik.handleSubmit}
          className="max-w-md space-y-4"
        >
          <FormInput
            formik={formik}
            name="currentPassword"
            label="Current password"
            type="password"
            autoComplete="current-password"
          />
          <FormInput
            formik={formik}
            name="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            hint="Use at least 8 characters"
          />
          <FormInput
            formik={formik}
            name="confirmPassword"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
          />
          <Button type="submit" className="h-10 px-4" isLoading={isPending}>
            Change password
          </Button>
        </form>
      </SettingsCard>

      <SettingsCard
        title="Two-factor authentication"
        description="Ask for a code from an authenticator app each time you sign in."
      >
        <div className="flex flex-wrap gap-3">
          <Button className="h-10 px-4" onClick={() => setMfaDialog("enable")}>
            Set up
          </Button>
          <Button
            variant="outline"
            className="h-10 px-4"
            onClick={() => setMfaDialog("disable")}
          >
            Turn off
          </Button>
        </div>
      </SettingsCard>

      {mfaDialog === "enable" && (
        <EnableMfaDialog
          onClose={() => setMfaDialog(null)}
          onChanged={() => logout()}
        />
      )}
      {mfaDialog === "disable" && (
        <DisableMfaDialog
          onClose={() => setMfaDialog(null)}
          onChanged={() => logout()}
        />
      )}
    </>
  );
}
