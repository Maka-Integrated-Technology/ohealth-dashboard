import { Skeleton } from "~/components/ui/skeleton";
import { LoadFailed, PageContainer } from "./_primitives";

export function RequestLoading({
  isError,
  what,
}: {
  isError: boolean;
  what: string;
}) {
  return (
    <PageContainer>
      {isError ? (
        <LoadFailed what={what} />
      ) : (
        <>
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96 w-full" />
        </>
      )}
    </PageContainer>
  );
}
