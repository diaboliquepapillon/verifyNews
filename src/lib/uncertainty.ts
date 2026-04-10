import type { FactCheckHit, VerificationResult } from "@/lib/verifyGroq";
import type { RiskTier } from "@/lib/riskTier";

export type UncertaintyBand = "high" | "medium" | "lower";

/** Rule-based bands only; not statistically calibrated. */
export function computeUncertaintyBand(
  result: VerificationResult,
  factCheck: FactCheckHit,
  riskTier: RiskTier,
): UncertaintyBand {
  const highRiskCount = result.riskSignals.filter((s) =>
    s.toUpperCase().startsWith("HIGH"),
  ).length;

  if (factCheck.found && highRiskCount === 0 && result.confidence >= 65) {
    return "lower";
  }

  if (
    riskTier === "elevated" ||
    !factCheck.found ||
    highRiskCount >= 2 ||
    result.confidence < 50
  ) {
    return "high";
  }

  return "medium";
}

export function uncertaintyBandLabel(band: UncertaintyBand): string {
  switch (band) {
    case "high":
      return "High uncertainty";
    case "medium":
      return "Medium uncertainty";
    case "lower":
      return "Lower uncertainty";
  }
}

export function uncertaintyBandExplanation(band: UncertaintyBand): string {
  return `${uncertaintyBandLabel(band)} — not a statistical score; based on whether external fact-check data matched and how strong the screening signals are.`;
}
