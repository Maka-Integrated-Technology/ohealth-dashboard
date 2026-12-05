import { ChevronsUpDown } from "lucide-react";
import { useNavigate } from "react-router";
import { Button } from "~/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu";
import { useMe } from "~/features/auth/hooks";
import { listContextOptions } from "~/features/auth/resolve-post-auth-route";
export function ContextSwitcher() {
  const navigate = useNavigate();
  const { data } = useMe();
  const options = data ? listContextOptions(data.account_context) : [];
  if (options.length < 2) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          Switch context <ChevronsUpDown className="ml-1 size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {options.map((o) => (
          <DropdownMenuItem key={o.key} onClick={() => void navigate(o.path)}>
            {o.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
