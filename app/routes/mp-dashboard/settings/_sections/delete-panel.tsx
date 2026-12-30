import { useState } from "react";
import { TriangleAlert } from "lucide-react";
import { SettingsCard } from "~/components/settings/settings-card";
import { ConfirmDialog } from "~/components/shared/confirm-dialog";
import { Button } from "~/components/ui/button";
import { useDeleteAccount } from "~/features/account/hooks";
import { useLogout } from "~/features/auth/hooks";

const REMOVED = [
  "Your profile and verification documents",
  "Your availability and upcoming appointments",
  "Access to your patients and consultation notes",
  "Your earnings history",
];

export function DeletePanel() {
  const [open, setOpen] = useState(false);
  const { mutate: deleteAccount, isPending } = useDeleteAccount();
  const { mutate: logout } = useLogout();

  return (
    <SettingsCard
      title="Delete account"
      description="Permanently remove your OHealth account. This cannot be undone."
    >
      <Button
        variant="destructive"
        className="h-10 px-4"
        onClick={() => setOpen(true)}
      >
        Delete Account
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        icon={TriangleAlert}
        destructive
        title="Confirm Account Deletion"
        description="This is permanent. The following will be deleted:"
        confirmLabel="Delete Account"
        isPending={isPending}
        onConfirm={() =>
          deleteAccount(undefined, { onSuccess: () => logout() })
        }
      >
        <ul className="bg-muted w-full list-disc space-y-1 rounded-lg py-3 pr-3 pl-7 text-left text-sm">
          {REMOVED.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </ConfirmDialog>
    </SettingsCard>
  );
}
