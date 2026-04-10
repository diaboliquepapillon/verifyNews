import type { FactCheckHit, VerificationVerdict } from "@/lib/verifyGroq";

export type VerdictIconVariant = "neutral" | "teal" | "positive" | "negative" | "caution" | "info";

export type ResolvedVerdictPresentation = {
  /** Primary user-facing headline */
  label: string;
  /** One line under the title (scope / evidence) */
  scopeLine: string;
  banner: string;
  bar: string;
  pill: string;
  iconVariant: VerdictIconVariant;
  /** Strip gradient on inner card */
  cardGradient: string;
};

function fcSupportsTrue(fc: FactCheckHit): boolean {
  const t = fc.verdicts.join(" ").toLowerCase();
  return t.includes("true") || t.includes("correct") || t.includes("accurate");
}

function fcContradicts(fc: FactCheckHit): boolean {
  const t = fc.verdicts.join(" ").toLowerCase();
  return (
    t.includes("false") ||
    t.includes("misleading") ||
    t.includes("incorrect") ||
    t.includes("fabricat")
  );
}

/**
 * User-facing copy: internal enums stay the same; this layer avoids false certainty.
 */
export function resolveVerdictPresentation(
  verdict: VerificationVerdict,
  factCheck: FactCheckHit,
): ResolvedVerdictPresentation {
  const neutralBanner =
    "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-950/40";
  const neutralBar = "bg-slate-500";
  const neutralPill =
    "border-slate-200 bg-slate-100 text-slate-800 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200";

  if (verdict === "likely_true") {
    if (factCheck.found && fcSupportsTrue(fc)) {
      return {
        label: "Aligned with fact-check reference",
        scopeLine:
          "External fact-check data suggests this claim has been rated mostly true or accurate. Still read the original check for scope and date.",
        banner:
          "border-teal-200 bg-teal-50 dark:border-teal-800 dark:bg-teal-950/35",
        bar: "bg-teal-600",
        pill:
          "border-teal-200 bg-teal-100 text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-100",
        iconVariant: "teal",
        cardGradient: "from-teal-500 to-sky-500",
      };
    }
    if (factCheck.found && !fcContradicts(fc)) {
      return {
        label: "Related fact-check material found",
        scopeLine:
          "A database returned related fact-check text. It may not be the same exact claim—compare wording before treating it as confirmation.",
        banner:
          "border-teal-200/80 bg-teal-50/80 dark:border-teal-800 dark:bg-teal-950/30",
        bar: "bg-teal-500",
        pill:
          "border-teal-200 bg-teal-100 text-teal-900 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-100",
        iconVariant: "teal",
        cardGradient: "from-teal-500 to-cyan-500",
      };
    }
    return {
      label: "Plausible, not verified",
      scopeLine:
        "The headline reads coherently, but we did not match a fact-check entry for this wording. That does not mean the claim is true.",
      banner: neutralBanner,
      bar: neutralBar,
      pill: neutralPill,
      iconVariant: "neutral",
      cardGradient: "from-slate-500 to-slate-600",
    };
  }

  if (verdict === "likely_false") {
    if (factCheck.found && fcContradicts(fc)) {
      return {
        label: "Contradicted by fact-check reference",
        scopeLine:
          "External fact-check data rates this or a closely related claim as false or misleading. Open the checkers’ pages for full context.",
        banner: "border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950/30",
        bar: "bg-red-500",
        pill:
          "border-red-200 bg-red-100 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200",
        iconVariant: "negative",
        cardGradient: "from-red-500 to-rose-500",
      };
    }
    return {
      label: "Misleading or risky (heuristic)",
      scopeLine:
        "Screening flags or patterns suggest caution. Without a fact-check match, treat this as a reason to investigate—not proof the headline is false.",
      banner:
        "border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30",
      bar: "bg-amber-500",
      pill:
        "border-amber-200 bg-amber-100 text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-100",
      iconVariant: "caution",
      cardGradient: "from-amber-500 to-orange-500",
    };
  }

  if (verdict === "needs_more_context") {
    return {
      label: "Insufficient information",
      scopeLine:
        "The headline is too thin on who, when, where, or what happened to assess responsibly. Add a source, date, or quote and run again.",
      banner:
        "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30",
      bar: "bg-amber-400",
      pill:
        "border-amber-200 bg-amber-100 text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200",
      iconVariant: "caution",
      cardGradient: "from-amber-400 to-orange-400",
    };
  }

  return {
    label: "Unclear or mixed",
    scopeLine:
      "Signals conflict or the claim is hard to classify from text alone. Prefer manual checks over sharing.",
    banner: "border-sky-200 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/30",
    bar: "bg-sky-500",
    pill:
      "border-sky-200 bg-sky-100 text-sky-800 dark:border-sky-800 dark:bg-sky-950/50 dark:text-sky-200",
    iconVariant: "info",
    cardGradient: "from-sky-500 to-blue-500",
  };
}
