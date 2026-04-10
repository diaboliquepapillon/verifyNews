import type { FactCheckHit, VerificationResult } from "@/lib/verifyGroq";

export type ExternalEvidenceLevel = "none" | "related" | "supports" | "contradicts";

export function getExternalEvidenceLevel(
  result: VerificationResult,
  factCheck: FactCheckHit,
): ExternalEvidenceLevel {
  if (!factCheck.found) return "none";
  const t = factCheck.verdicts.join(" ").toLowerCase();
  const falsey =
    t.includes("false") || t.includes("misleading") || t.includes("incorrect");
  const truey = t.includes("true") || t.includes("correct") || t.includes("accurate");
  if (falsey && result.verdict === "likely_false") return "contradicts";
  if (truey && result.verdict === "likely_true") return "supports";
  return "related";
}

export function externalEvidenceSummary(level: ExternalEvidenceLevel): {
  title: string;
  body: string;
} {
  switch (level) {
    case "none":
      return {
        title: "Fact-check database",
        body: "No matching fact-check entry for this exact wording. That does not mean the claim is true.",
      };
    case "related":
      return {
        title: "Fact-check database",
        body: "Related fact-check text was returned. Compare the claim wording and dates before relying on it.",
      };
    case "supports":
      return {
        title: "Fact-check database",
        body: "A returned reference aligns with a mostly-true style rating. Open the original fact-check for scope.",
      };
    case "contradicts":
      return {
        title: "Fact-check database",
        body: "A returned reference aligns with false or misleading ratings. Read the full fact-check article.",
      };
  }
}

export function countRiskSeverity(result: VerificationResult): {
  high: number;
  med: number;
  low: number;
} {
  let high = 0;
  let med = 0;
  let low = 0;
  for (const s of result.riskSignals) {
    const u = s.toUpperCase();
    if (u.startsWith("HIGH")) high += 1;
    else if (u.startsWith("MED")) med += 1;
    else if (u.startsWith("LOW")) low += 1;
  }
  return { high, med, low };
}

export function rhetoricFlagsSummary(result: VerificationResult): string {
  const { high, med, low } = countRiskSeverity(result);
  const n = result.riskSignals.length;
  if (n === 0) {
    return "No rhetoric or pattern flags from the screening pass. That is not evidence the claim is true.";
  }
  return `${n} flag${n > 1 ? "s" : ""} (${high} high / ${med} medium / ${low} low). Heuristic only—not proof.`;
}
