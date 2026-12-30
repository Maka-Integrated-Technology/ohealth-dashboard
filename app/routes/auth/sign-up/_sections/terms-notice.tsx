import { Link } from "react-router";

export function TermsNotice({
  isError,
  onRetry,
}: {
  isError: boolean;
  onRetry: () => void;
}) {
  return (
    <>
      {isError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <p>We couldn&apos;t load the latest terms right now.</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 min-h-11 font-semibold underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      ) : null}
      <p className="text-center text-xs leading-5 text-slate-500">
        By signing up, you agree to our{" "}
        <Link
          to="/terms"
          target="_blank"
          className="font-semibold text-slate-700"
        >
          Terms and Conditions
        </Link>{" "}
        and Privacy Policy.
      </p>
    </>
  );
}
