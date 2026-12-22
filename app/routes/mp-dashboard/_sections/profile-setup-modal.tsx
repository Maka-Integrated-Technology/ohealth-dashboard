import { Check } from "lucide-react";
import { Link } from "react-router";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "~/components/ui/dialog";
import { Button } from "~/components/ui/button";
import type {
  ProfileSetupItemKey,
  ProfileSetupStatus,
} from "~/features/profile-setup/types";

interface ChecklistItem {
  key: ProfileSetupItemKey;
  label: string;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  { key: "verified", label: "Verified" },
  { key: "availabilitySet", label: "Set Availability" },
  { key: "consultationPriceSet", label: "Set Consultation Price" },
  { key: "profilePhotoSet", label: "Add Profile Photo and Description" },
];

interface ProfileSetupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  status: ProfileSetupStatus;
}

export function ProfileSetupModal({
  open,
  onOpenChange,
  status,
}: ProfileSetupModalProps) {
  const allComplete = CHECKLIST_ITEMS.every((item) => status[item.key]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="space-y-6 p-6 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center">
            Complete Profile Setup
          </DialogTitle>
          <DialogDescription className="text-center">
            Complete your profile to start connecting with patients and growing
            your practice.
          </DialogDescription>
        </DialogHeader>

        <ul className="space-y-4">
          {CHECKLIST_ITEMS.map((item) => {
            const done = status[item.key];
            return (
              <li
                key={item.key}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-foreground flex items-center gap-2">
                  <span className="bg-primary size-1.5 rounded-full" />
                  {item.label}
                </span>
                {done ? (
                  <Check className="size-4 text-green-600" />
                ) : item.key === "verified" ? (
                  <span className="text-muted-foreground">In review</span>
                ) : (
                  <Link
                    to={
                      item.key === "availabilitySet"
                        ? "/pro/availability"
                        : "/pro/settings"
                    }
                    className="text-primary text-sm font-medium hover:underline"
                  >
                    Setup →
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <Button
          className="w-full p-5"
          disabled={!allComplete}
          onClick={() => onOpenChange(false)}
        >
          Preview Profile
        </Button>
      </DialogContent>
    </Dialog>
  );
}
