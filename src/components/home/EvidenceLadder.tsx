import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type Rung = {
  id: string;
  label: string;
  detail: string;
  status: "reached" | "partial" | "not_run";
};

export function EvidenceLadder({
  factCheckHit,
  hasArticlePreview,
}: {
  factCheckHit: boolean;
  hasArticlePreview: boolean;
}) {
  const rungs: Rung[] = [
    {
      id: "ingest",
      label: "Headline + your notes",
      detail: "Always used for this run.",
      status: "reached",
    },
    {
      id: "fc",
      label: "Fact-check database lookup",
      detail: factCheckHit
        ? "A related entry was returned (compare wording)."
        : "No entry matched this headline text.",
      status: factCheckHit ? "reached" : "not_run",
    },
    {
      id: "article",
      label: "Article page content",
      detail: hasArticlePreview
        ? "Title or body snippet was fetched for a quick consistency hint."
        : "Not fetched; link is metadata only unless preview succeeded.",
      status: hasArticlePreview ? "partial" : "not_run",
    },
    {
      id: "primary",
      label: "Primary sources & corroboration",
      detail: "Requires your follow-up (official statements, filings, full video).",
      status: "not_run",
    },
  ];

  return (
    <div className="rounded-xl border border-border bg-card px-4 py-4 shadow-sm">
      <p className="text-sm font-semibold text-foreground">Evidence ladder</p>
      <p className="mt-1 text-xs text-muted-foreground">
        Higher rungs carry more weight. Language-only screening never replaces the bottom rungs.
      </p>
      <ol className="mt-4 space-y-3">
        {rungs.map((r, i) => (
          <li key={r.id} className="flex gap-3 text-sm">
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                r.status === "reached" &&
                  "border-emerald-500/70 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200",
                r.status === "partial" &&
                  "border-amber-500/70 bg-amber-50 text-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
                r.status === "not_run" && "border-border bg-muted/50 text-muted-foreground",
              )}
            >
              {r.status === "reached" ? (
                <Check className="h-3.5 w-3.5" aria-hidden />
              ) : r.status === "partial" ? (
                "~"
              ) : (
                <Minus className="h-3.5 w-3.5" aria-hidden />
              )}
            </span>
            <div>
              <span className="font-medium text-foreground">
                {i + 1}. {r.label}
              </span>
              <p className="text-xs text-muted-foreground">{r.detail}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
