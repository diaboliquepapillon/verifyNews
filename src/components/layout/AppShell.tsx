import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";
import { BookOpen, FileText, Home, Moon, Sparkles, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { VerificationVerdict } from "@/lib/verifyGroq";

export type HistoryItem = {
  headline: string;
  verdict: VerificationVerdict;
  confidence: number;
  submittedAt: number;
};

interface AppShellProps {
  children: ReactNode;
  history?: HistoryItem[];
  onHistorySelect?: (headline: string) => void;
}

const verdictDot: Record<VerificationVerdict, string> = {
  likely_true: "bg-slate-500",
  likely_false: "bg-amber-500",
  unclear: "bg-sky-500",
  needs_more_context: "bg-amber-400",
};

const verdictLabel: Record<VerificationVerdict, string> = {
  likely_true: "Plausible",
  likely_false: "Caution",
  unclear: "Unclear",
  needs_more_context: "More info",
};

const itemClass =
  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    itemClass,
    isActive &&
      "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm ring-1 ring-teal-500/20",
  );

function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-0 font-bold tracking-tight", className)}>
      <span className="text-teal-600 dark:text-teal-400">verify</span>
      <span className="text-slate-800 dark:text-slate-100">news</span>
    </span>
  );
}

export function AppShell({ children, history = [], onHistorySelect }: AppShellProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card px-4 py-3 shadow-sm lg:hidden">
        <LogoMark className="text-lg" />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle light or dark mode"
        >
          <span className="relative inline-flex h-4 w-4">
            <Sun className="absolute inset-0 h-4 w-4 transition-opacity dark:opacity-0" />
            <Moon className="absolute inset-0 h-4 w-4 opacity-0 transition-opacity dark:opacity-100" />
          </span>
        </Button>
      </header>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[220px] flex-col border-r border-border bg-sidebar shadow-sm lg:flex">
        <div className="border-b border-sidebar-border px-5 py-6">
          <LogoMark className="text-xl" />
          <p className="mt-2 text-xs leading-snug text-muted-foreground">
            Check headlines before you share.
          </p>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto p-3">
          <NavLink to="/" className={navClass} end>
            <Home className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
            Home
          </NavLink>
          <a href="#case-intake" className={itemClass}>
            <Sparkles className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            Check a headline
          </a>
          <a href="#analysis-report" className={itemClass}>
            <FileText className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
            Your result
          </a>
          <a href="#algorithm-explorer" className={itemClass}>
            <BookOpen className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
            How it works
          </a>

          {/* Session history */}
          {history.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Recent checks
              </p>
              <ul className="space-y-1">
                {history.map((item, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => onHistorySelect?.(item.headline)}
                      className="flex w-full items-start gap-2 rounded-lg px-3 py-2 text-left transition-colors hover:bg-sidebar-accent"
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                          verdictDot[item.verdict],
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-sidebar-foreground">
                          {item.headline.length > 32
                            ? item.headline.slice(0, 32) + "…"
                            : item.headline}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {verdictLabel[item.verdict]} · {item.confidence}%
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </nav>

        <div className="border-t border-sidebar-border p-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label="Toggle light or dark mode"
          >
            <span className="relative inline-flex h-4 w-4 shrink-0">
              <Sun className="absolute inset-0 h-4 w-4 transition-opacity dark:opacity-0" />
              <Moon className="absolute inset-0 h-4 w-4 opacity-0 transition-opacity dark:opacity-100" />
            </span>
            Light / dark
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col lg:pl-[220px]">
        <div className="flex-1">{children}</div>
      </div>
    </div>
  );
}
