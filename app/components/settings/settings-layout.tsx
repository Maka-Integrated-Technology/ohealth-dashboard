import { useState, type ReactNode } from "react";
import { LogOut, type LucideIcon } from "lucide-react";
import { useSearchParams } from "react-router";
import { LogoutDialog } from "~/components/shared/logout-dialog";
import { cn } from "~/lib/utils/helpers";

export interface SettingsTab {
  key: string;
  label: string;
  icon: LucideIcon;
  panel: ReactNode;
}

interface SettingsLayoutProps {
  title: string;
  description: string;
  summary?: ReactNode;
  tabs: SettingsTab[];
}

const ITEM_CLASS =
  "flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors";

export function SettingsLayout({
  title,
  description,
  summary,
  tabs,
}: SettingsLayoutProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [logoutOpen, setLogoutOpen] = useState(false);
  const active =
    tabs.find((tab) => tab.key === searchParams.get("tab")) ?? tabs[0]!;

  return (
    <div className="bg-background min-h-full w-full px-4 py-5 sm:px-6 lg:px-7">
      <div className="mx-auto w-full max-w-[1200px]">
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
          {title}
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">{description}</p>

        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
          <div className="border-border bg-card min-w-0 rounded-xl border p-3">
            {summary && (
              <div className="border-border mb-3 border-b px-1 pb-3">
                {summary}
              </div>
            )}
            <nav
              aria-label="Settings"
              className="flex gap-1 overflow-x-auto lg:flex-col"
            >
              {tabs.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  aria-current={key === active.key ? "page" : undefined}
                  onClick={() => setSearchParams({ tab: key })}
                  className={cn(
                    ITEM_CLASS,
                    key === active.key
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted"
                  )}
                >
                  <Icon className="size-4" /> {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setLogoutOpen(true)}
                className={cn(
                  ITEM_CLASS,
                  "text-destructive hover:bg-destructive/10"
                )}
              >
                <LogOut className="size-4" /> Log out
              </button>
            </nav>
          </div>
          <div key={active.key} className="min-w-0 space-y-5">
            {active.panel}
          </div>
        </div>
      </div>
      <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
    </div>
  );
}
