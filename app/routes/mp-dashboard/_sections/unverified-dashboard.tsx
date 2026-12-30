import { VerificationAttention } from "~/components/verification/verification-attention";
import { useMe } from "~/features/auth/hooks";
import {
  useRefreshAccess,
  useUploadProfessionalDocuments,
} from "~/features/verification/hooks";
import { PROFESSIONAL_DOCUMENTS } from "~/features/verification/types";
import { ActivityFeed } from "./activity-feed";
import { DashboardEmptyCard } from "./dashboard-empty-card";
import { Header } from "./header";
import { StatsCards } from "./stats-cards";

export function UnverifiedDashboard({ rejected }: { rejected: boolean }) {
  const account = useMe().data?.account_context.account;
  const upload = useUploadProfessionalDocuments();
  const refresh = useRefreshAccess();
  const displayName = [account?.first_name, account?.last_name]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="bg-background min-h-screen p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-350">
        <Header
          status={rejected ? "rejected" : "pending"}
          displayName={displayName || undefined}
        />
        <div className="mt-8 flex flex-col gap-6 lg:flex-row">
          <div className="min-w-0 flex-1 space-y-6">
            <StatsCards isPlaceholder />
            {rejected ? (
              <VerificationAttention
                documents={PROFESSIONAL_DOCUMENTS}
                isPending={upload.isPending || refresh.isPending}
                error={upload.error}
                onSubmit={(files) =>
                  upload.mutate(files, { onSuccess: () => refresh.mutate() })
                }
              />
            ) : (
              <>
                <DashboardEmptyCard
                  heading="TODAY'S APPOINTMENT"
                  title="No appointments"
                  description="You don't have any appointments today yet. Once patients book consultations, they'll appear here in chronological order."
                />
                <DashboardEmptyCard
                  heading="APPOINTMENT REQUESTS"
                  title="No appointment requests"
                  description="You don't have any appointment requests yet. Once patients book consultations, appointment requests will appear here."
                />
              </>
            )}
          </div>
          <div className="w-full shrink-0 lg:w-80 xl:w-96">
            <ActivityFeed status={rejected ? "rejected" : "pending"} />
          </div>
        </div>
      </div>
    </div>
  );
}
