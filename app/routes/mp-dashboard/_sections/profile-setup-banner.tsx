import { useState } from "react";
import type { ProfileSetupStatus } from "~/features/profile-setup/types";
import { ProfileSetupModal } from "./profile-setup-modal";

function countCompleted(status: ProfileSetupStatus) {
  return Object.values(status).filter(Boolean).length;
}

interface ProfileSetupBannerProps {
  status: ProfileSetupStatus;
}

export function ProfileSetupBanner({ status }: ProfileSetupBannerProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const completed = countCompleted(status);
  const total = 4;

  if (completed === total) {
    return null;
  }

  return (
    <>
      <div className="border-border bg-card flex flex-col items-start justify-between gap-2 rounded-lg border px-4 py-2 text-sm sm:flex-row sm:items-center">
        <p className="text-foreground">
          <span className="text-primary font-semibold">
            {completed}/{total}
          </span>{" "}
          Complete your profile setup to start receiving patient bookings and
          consultations.
        </p>
        <button
          onClick={() => setModalOpen(true)}
          className="text-primary shrink-0 font-medium hover:underline"
        >
          Complete Setup →
        </button>
      </div>

      <ProfileSetupModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        status={status}
      />
    </>
  );
}
