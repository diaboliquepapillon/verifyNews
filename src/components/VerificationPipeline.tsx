import type { CSSProperties } from "react";
import { useEffect, useState } from "react";
import { BadgeCheck, Database, Globe, Inbox, Radar, Scale } from "lucide-react";
import { cn } from "@/lib/utils";

const STAGES = [
  {
    key: "factcheck",
    title: "Fact-check lookup",
    detail: "Search external claim databases for matching verdicts.",
    icon: Globe,
  },
  {
    key: "ingestion",
    title: "Ingestion",
    detail: "Collect headline and metadata you entered.",
    icon: Inbox,
  },
  {
    key: "signals",
    title: "Signal extraction",
    detail: "Source credibility cues, emotional or clickbait language, entity checks.",
    icon: Radar,
  },
  {
    key: "matching",
    title: "Claim matching",
    detail: "Align claims with fact-check patterns and news-style plausibility.",
    icon: Database,
  },
  {
    key: "scoring",
    title: "Evidence scoring",
    detail: "Weight all signals - external data carries highest authority.",
    icon: Scale,
  },
  {
    key: "verdict",
    title: "Verdict output",
    detail: "Label plus plain-language explanation and next steps.",
    icon: BadgeCheck,
  },
] as const;

type StepState = "idle" | "pending" | "active" | "complete";

export type PipelinePhase = "idle" | "factcheck" | "groq" | "gemini" | "complete";

function stepState(
  index: number,
  phase: PipelinePhase,
  modelTick: number,
): StepState {
  if (phase === "complete") return "complete";
  if (phase === "idle") return "idle";

  if (phase === "factcheck") {
    if (index === 0) return "active";
    if (index === 1) return "complete";
    return "pending";
  }

  // LLM phase (Groq or Gemini): fact-check + ingestion done; advance 2..5 while the model runs
  if (index <= 1) return "complete";
  const activeIdx = 2 + Math.min(modelTick, STAGES.length - 1 - 2);
  if (index < activeIdx) return "complete";
  if (index === activeIdx) return "active";
  return "pending";
}

export function VerificationPipeline({
  phase,
  hasResult,
  sourceDomain,
  factCheckFound,
}: {
  phase: PipelinePhase;
  hasResult: boolean;
  sourceDomain?: string | null;
  factCheckFound?: boolean;
}) {
  const [modelTick, setModelTick] = useState(0);
  const loading = phase === "factcheck" || phase === "groq" || phase === "gemini";

  useEffect(() => {
    if (phase !== "groq" && phase !== "gemini") {
      setModelTick(0);
      return;
    }
    setModelTick(0);
    const id = window.setInterval(() => {
      const advance = () =>
        setModelTick((t) => (t < STAGES.length - 1 - 2 ? t + 1 : STAGES.length - 1 - 2));
      if (typeof document !== "undefined" && document.startViewTransition) {
        document.startViewTransition(advance);
      } else {
        advance();
      }
    }, 520);
    return () => clearInterval(id);
  }, [phase]);

  if (phase === "idle" && !hasResult) return null;

  const effectivePhase: PipelinePhase =
    hasResult && !loading ? "complete" : phase;

  return (
    <div
      className="pipeline-widget rounded-xl border border-border bg-card p-4 shadow-sm md:p-5"
      style={{ viewTransitionName: "verifynews-pipeline" } as CSSProperties}
      aria-busy={loading}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-foreground">Verification pipeline</h3>
        {loading && (
          <span className="text-xs font-medium text-teal-700 dark:text-teal-400">Running…</span>
        )}
        {hasResult && !loading && (
          <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
            Complete
          </span>
        )}
      </div>

      <ol className="mt-4 space-y-0">
        {STAGES.map((stage, index) => {
          const state = stepState(index, effectivePhase, modelTick);
          const Icon = stage.icon;

          let detail = stage.detail;
          if (index === 0 && effectivePhase === "complete" && factCheckFound !== undefined) {
            detail = factCheckFound
              ? "External fact-check match found - verdict informed by real data."
              : "No matching fact-checks in external databases - using language analysis only.";
          }
          if (index === 1 && sourceDomain) {
            detail = `Headline, your notes, and extracted domain: ${sourceDomain}.`;
          }

          return (
            <li
              key={stage.key}
              className={cn(
                "relative flex items-start gap-3 border-l-2 py-3 pl-4 transition-all duration-300 ease-out md:gap-4 md:pl-5",
                state === "idle" && "border-transparent opacity-40",
                state === "pending" && "border-border opacity-40",
                state === "active" &&
                  "border-teal-500 bg-teal-50/50 dark:border-teal-500 dark:bg-teal-950/25",
                state === "complete" &&
                  "border-emerald-500/70 bg-emerald-50/30 dark:border-emerald-600 dark:bg-emerald-950/20",
              )}
              style={{ viewTransitionName: `pipeline-${stage.key}` } as CSSProperties}
            >
              <div
                className={cn(
                  "mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200",
                  state === "active" &&
                    "border-teal-500 bg-white text-teal-700 shadow-sm dark:bg-teal-950 dark:text-teal-300",
                  state === "complete" &&
                    "border-emerald-500/60 bg-emerald-100 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
                  (state === "pending" || state === "idle") &&
                    "border-border bg-muted/40 text-muted-foreground",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </div>
              <div className="min-w-0 flex-1 pt-0.5">
                <p className="text-sm font-semibold text-foreground">
                  {index + 1}. {stage.title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{detail}</p>
              </div>
              <div className="ml-auto flex w-14 shrink-0 justify-end pt-1">
                {state === "active" && loading && (
                  <span
                    className="inline-flex h-4 w-4 animate-pulse rounded-full bg-teal-500"
                    aria-hidden
                  />
                )}
                {state === "complete" && (
                  <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    Done
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
