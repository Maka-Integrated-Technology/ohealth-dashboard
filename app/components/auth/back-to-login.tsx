import { ArrowLeft } from "lucide-react";
import { Link } from "react-router";

export function BackToLogin() {
  return (
    <Link
      to="/login"
      className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
    >
      <ArrowLeft className="size-4" />
      Back to log in
    </Link>
  );
}
