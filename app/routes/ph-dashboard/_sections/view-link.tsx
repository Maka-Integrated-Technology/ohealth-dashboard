import { Eye } from "lucide-react";
import { Link } from "react-router";
import { Button } from "~/components/ui/button";

export function ViewLink({ to, label }: { to: string; label: string }) {
  return (
    <Button asChild variant="ghost" size="sm">
      <Link to={to} aria-label={label}>
        <Eye /> View
      </Link>
    </Button>
  );
}
