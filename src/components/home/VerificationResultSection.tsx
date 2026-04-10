import { forwardRef } from "react";
import { ChevronDown, Copy } from "lucide-react";
import { toast } from "sonner";
import { EvidenceLadder } from "@/components/home/EvidenceLadder";
import { NotCheckedPanel } from "@/components/home/NotCheckedPanel";
import { VerdictBannerIcon } from "@/components/home/VerdictBannerIcon";
import { VerdictNextStepsCallout } from "@/components/home/VerdictNextStepsCallout";
import { VerificationFeedback } from "@/components/home/VerificationFeedback";
import { copyVerificationSummary } from "@/components/home/verificationCopy";
import {
  riskDotClass,
  riskPillClass,
  stripRiskPrefix,
} from "@/components/home/verificationRiskUi";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import type { ArticlePreviewResult } from "@/lib/articlePreview";
import type { FactCheckHit, VerificationResult } from "@/lib/verifyGroq";
import {
  externalEvidenceSummary,
  getExternalEvidenceLevel,
  rhetoricFlagsSummary,
} from "@/lib/signals";
import { classifyHeadlineRisk, describeRiskTopicsForUi } from "@/lib/riskTier";
import {
  computeUncertaintyBand,
  uncertaintyBandExplanation,
  uncertaintyBandLabel,
} from "@/lib/uncertainty";
import { resolveVerdictPresentation } from "@/lib/verdictDisplay";
import { cn } from "@/lib/utils";

type Props = {
  caseTitle: string;
  result: VerificationResult;
  factCheck: FactCheckHit;
  submittedSourceUrl?: string;
  articlePreview: ArticlePreviewResult | null;
};

function FactCheckDetail({ fc }: { fc: FactCheckHit }) {
  if (!fc.found) return null;
  return (
    <div className="rounded-xl border border-teal-200/70 bg-teal-50/40 px-4 py-3 dark:border-teal-900/50 dark:bg-teal-950/25">
      <p className="text-xs font-semibold uppercase tracking-wide text-teal-900 dark:text-teal-200">
        Fact-check database returned text
      </p>
      {fc.proofText ? (
        <p className="mt-2 text-sm leading-relaxed text-foreground/90">{fc.proofText}</p>
      ) : null}
      {fc.publishers.length > 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">
          <span className="font-medium text-foreground">Sources referenced:</span>{" "}
          {fc.publishers.join(", ")}
        </p>
      ) : null}
      {fc.verdicts.length > 0 && !fc.proofText ? (
        <p className="mt-2 text-sm text-foreground/90">{fc.verdicts.join(" · ")}</p>
      ) : null}
      {fc.relatedTitles.length > 0 ? (
        <div className="mt-2">
          <p className="text-xs font-medium text-foreground">Related article titles (if any)</p>
          <ul className="mt-1 list-inside list-disc text-xs text-muted-foreground">
            {fc.relatedTitles.slice(0, 5).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <p className="mt-2 text-xs text-muted-foreground">
        Compare your exact headline wording to the fact-check claim. Partial matches are not
        confirmation.
      </p>
    </div>
  );
}

export const VerificationResultSection = forwardRef<HTMLElement, Props>(
  function VerificationResultSection(
    { caseTitle, result, factCheck, submittedSourceUrl, articlePreview },
    ref,
  ) {
    const presentation = resolveVerdictPresentation(result.verdict, factCheck);
    const { tier: riskTier, tags: riskTags } = classifyHeadlineRisk(caseTitle);
    const band = computeUncertaintyBand(result, factCheck, riskTier);
    const extLevel = getExternalEvidenceLevel(result, factCheck);
    const extSummary = externalEvidenceSummary(extLevel);
    const hasSourceUrl = Boolean(submittedSourceUrl?.trim());
    const previewOk = articlePreview?.ok === true;
    const cardGradient = presentation.cardGradient;
    const riskTopicsLine = describeRiskTopicsForUi(riskTags);
    const topicSnapshot =
      riskTier === "elevated" && riskTopicsLine
        ? riskTopicsLine
        : "Standard screening. Still verify high-stakes claims with primary sources.";

    return (
      <section
        id="analysis-report"
        ref={ref}
        className="scroll-mt-6"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="mb-3 text-xs text-muted-foreground">
          Decision-support only, not a determination of truth — headline, your notes, link domain
          (if any), optional fact-check match, and screening heuristics.
        </p>

        <div className={cn("rounded-xl border-2 p-6 shadow-md", presentation.banner)}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <VerdictBannerIcon variant={presentation.iconVariant} />
              <div>
                <p className="text-2xl font-bold tracking-tight text-foreground">
                  {presentation.label}
                </p>
                <p className="mt-0.5 text-sm text-muted-foreground">{presentation.scopeLine}</p>
                <p className="mt-2 text-sm font-medium text-foreground">
                  Uncertainty: {uncertaintyBandLabel(band).toLowerCase()} — not a statistical score.
                </p>
                <a
                  href="#analysis-details"
                  className="mt-1 inline-block text-xs font-medium text-teal-700 underline underline-offset-2 hover:text-teal-800 dark:text-teal-400 dark:hover:text-teal-300"
                >
                  How we screened this (evidence and limits)
                </a>

                <details className="mt-3 group rounded-lg border border-border/80 bg-black/[0.03] px-3 py-2 dark:bg-white/[0.06]">
                  <summary className="cursor-pointer list-none text-xs font-medium text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
                    What this uncertainty level means
                    <ChevronDown className="ml-1 inline h-3.5 w-3.5 align-text-bottom text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                    {uncertaintyBandExplanation(band)}
                  </p>
                </details>

                <details className="mt-2 group rounded-lg border border-border/80 bg-black/[0.03] px-3 py-2 dark:bg-white/[0.06]">
                  <summary className="cursor-pointer list-none text-xs font-medium text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
                    Technical details
                    <ChevronDown className="ml-1 inline h-3.5 w-3.5 align-text-bottom text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-xs text-muted-foreground">
                    Model-reported score: {result.confidence}/100 — internal estimate only, not
                    statistical accuracy.
                  </p>
                </details>
              </div>
            </div>

            <button
              type="button"
              onClick={async () => {
                try {
                  await copyVerificationSummary(
                    caseTitle,
                    result,
                    presentation.label,
                    band,
                  );
                  toast.success("Notes copied to clipboard");
                } catch {
                  toast.error("Could not copy — try again");
                }
              }}
              className="shrink-0 flex items-center gap-1.5 rounded-lg border border-border bg-white/70 px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-white dark:bg-card/60 dark:hover:bg-card"
              title="Copy screening notes (includes disclaimer)"
            >
              <Copy className="h-3.5 w-3.5" />
              Copy notes
            </button>
          </div>
        </div>

        <details id="analysis-details" className="group mt-4 scroll-mt-6">
          <summary className="flex cursor-pointer list-none items-center justify-between rounded-xl border border-border bg-muted/15 px-4 py-3 text-sm font-semibold text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
            How we screened this (evidence ladder and limits)
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" />
          </summary>

          <div className="mt-3 space-y-4">
            <div className="rounded-xl border border-border bg-card px-4 py-3 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Screening snapshot
              </p>
              <ul className="mt-3 space-y-2 text-foreground/90">
                <li className="flex gap-2">
                  <span className="text-teal-600 dark:text-teal-400">•</span>
                  <span>
                    <span className="font-medium text-foreground">{extSummary.title}:</span>{" "}
                    {extSummary.body}
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-amber-600 dark:text-amber-400">•</span>
                  <span>
                    <span className="font-medium text-foreground">Rhetoric & patterns:</span>{" "}
                    {rhetoricFlagsSummary(result)}
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-slate-600 dark:text-slate-400">•</span>
                  <span>
                    <span className="font-medium text-foreground">Topic sensitivity:</span>{" "}
                    {topicSnapshot}
                  </span>
                </li>
              </ul>
            </div>

            <EvidenceLadder
              factCheckHit={factCheck.found}
              hasArticlePreview={previewOk}
            />
            <NotCheckedPanel
              hasSourceUrl={hasSourceUrl}
              articlePreviewAvailable={previewOk}
            />
            <FactCheckDetail fc={factCheck} />

            {hasSourceUrl && articlePreview !== null && (
              <div
                className={cn(
                  "rounded-xl border px-4 py-3 text-sm",
                  articlePreview.ok
                    ? "border-border bg-muted/20"
                    : "border-amber-200 bg-amber-50/50 dark:border-amber-900 dark:bg-amber-950/20",
                )}
              >
                <p className="font-semibold text-foreground">Article preview (title only)</p>
                {articlePreview.title ? (
                  <p className="mt-1 text-muted-foreground">
                    <span className="font-medium text-foreground">Page title:</span>{" "}
                    {articlePreview.title}
                  </p>
                ) : (
                  <p className="mt-1 text-muted-foreground">No title extracted.</p>
                )}
                <p className="mt-2 text-xs text-muted-foreground">{articlePreview.note}</p>
              </div>
            )}
          </div>
        </details>

        <Card className="mt-4 overflow-hidden rounded-xl border-border shadow-md">
          <div
            className={cn("h-1 w-full bg-gradient-to-r", cardGradient)}
            aria-hidden
          />

          <CardHeader className="border-b border-border bg-muted/20 pb-4">
            <p className="text-xs font-medium text-muted-foreground">Headline you submitted</p>
            <h2 className="mt-1.5 text-xl font-semibold leading-snug tracking-tight text-foreground">
              {caseTitle}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {factCheck.found && (
                <span className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium text-teal-800 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-200">
                  Database text returned
                </span>
              )}
              <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
                AI-assisted screening
              </span>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            <VerdictNextStepsCallout verdict={result.verdict} />

            <p className="text-sm leading-relaxed text-foreground/90">{result.summary}</p>

            {result.suggestedChecks.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground">What you can do next</h3>
                <ul className="mt-3 divide-y divide-border rounded-xl border border-emerald-200/60 bg-emerald-50/20 dark:border-emerald-900/40 dark:bg-emerald-950/15">
                  {result.suggestedChecks.map((c, i) => (
                    <li key={i} className="flex items-start gap-3 px-4 py-3 text-sm">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {result.riskSignals.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Why this deserves a closer look
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {result.riskSignals.slice(0, 5).map((s, i) => (
                    <span
                      key={i}
                      className={cn(
                        "flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
                        riskPillClass(s),
                      )}
                    >
                      <span
                        className={cn("h-1.5 w-1.5 shrink-0 rounded-full", riskDotClass(s))}
                      />
                      {stripRiskPrefix(s)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {(result.explicitClaims.length > 0 || result.impliedClaims.length > 0) && (
              <div className="space-y-4">
                {result.explicitClaims.length > 0 && (
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-sm font-semibold text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
                      Phrases from your headline
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden />
                    </summary>
                    <ol className="mt-3 list-decimal space-y-2 rounded-xl border border-border bg-muted/20 px-6 py-4 text-sm">
                      {result.explicitClaims.map((c, i) => (
                        <li key={i} className="pl-1 leading-snug">
                          {c}
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
                {result.impliedClaims.length > 0 && (
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-sm font-semibold text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
                      Interpretation (not literal wording)
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden />
                    </summary>
                    <ul className="mt-3 space-y-2 rounded-xl border border-dashed border-amber-200/80 bg-amber-50/30 px-4 py-3 text-sm dark:border-amber-900/50 dark:bg-amber-950/20">
                      {result.impliedClaims.map((c, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-amber-700 dark:text-amber-400">•</span>
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            )}

            <details className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between py-1 text-sm font-semibold text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
                How we thought about it (and what we skipped)
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden />
              </summary>

              <div className="mt-4 space-y-5">
                {result.reasoningSteps.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Steps
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {result.reasoningSteps.map((step, i) => (
                        <li
                          key={i}
                          className="flex gap-3 rounded-lg border-l-4 border-teal-400/70 bg-teal-50/30 py-2 pl-3 text-sm dark:border-teal-700 dark:bg-teal-950/20"
                        >
                          <span className="font-mono text-xs text-teal-700 dark:text-teal-400">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.evidenceThatWouldClarify.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      What would make this clearer
                    </h4>
                    <ul className="mt-2 space-y-1.5 rounded-xl border border-dashed border-sky-200 bg-sky-50/40 px-4 py-3 dark:border-sky-900 dark:bg-sky-950/20">
                      {result.evidenceThatWouldClarify.map((e, i) => (
                        <li key={i} className="flex gap-2 text-sm">
                          <span className="text-sky-600 dark:text-sky-400">•</span>
                          <span>{e}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.caveats && (
                  <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 text-sm text-muted-foreground dark:border-amber-900/50 dark:bg-amber-950/25">
                    <span className="font-semibold text-amber-950 dark:text-amber-100">
                      Remember:{" "}
                    </span>
                    {result.caveats}
                  </div>
                )}
              </div>
            </details>

            <VerificationFeedback headlineSnippet={caseTitle} />
          </CardContent>
        </Card>
      </section>
    );
  },
);
