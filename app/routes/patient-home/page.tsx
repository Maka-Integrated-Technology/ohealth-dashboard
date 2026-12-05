import { Link } from "react-router";
import { AuthShell } from "~/components/auth/auth-shell";
import { useLogout, useMe } from "~/features/auth/hooks";

export default function PatientHomeRoute() {
  const me = useMe();
  const logout = useLogout();
  const name = me.data?.account_context.account.first_name || "there";
  return (
    <AuthShell eyebrow="Patient home">
      <h1 className="mt-8 text-2xl font-semibold">Welcome back, {name}</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        Your patient workspace is ready. We’re keeping this entry point focused
        while the full patient surface is connected.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <Link
          to="/"
          className="rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white"
        >
          Refresh workspace
        </Link>
        <button
          type="button"
          onClick={() => logout.mutate()}
          className="text-sm font-semibold text-slate-600"
        >
          Sign out
        </button>
      </div>
    </AuthShell>
  );
}
