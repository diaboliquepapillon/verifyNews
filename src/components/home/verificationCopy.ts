import type { VerificationResult } from "@/lib/verifyGroq";
import type { UncertaintyBand } from "@/lib/uncertainty";
import { uncertaintyBandLabel } from "@/lib/uncertainty";
import { stripRiskPrefix } from "@/components/home/verificationRiskUi";

const CLIPBOARD_DISCLAIMER =
  "—\nThis is a first-pass screening from verifynews, not a determination of truth. " +
  "Confirm with primary sources before sharing.";

export async function copyVerificationSummary(
  headline: string,
  result: VerificationResult,
  verdictLabel: string,
  uncertaintyBand: UncertaintyBand,
) {
  const top3 = result.riskSignals
    .slice(0, 3)
    .map((s) => `  • ${stripRiskPrefix(s)}`);

  const lines = [
    `Headline: "${headline}"`,
    `Screening summary: ${verdictLabel}`,
    `Uncertainty band: ${uncertaintyBandLabel(uncertaintyBand)} (not a statistical score)`,
    "",
    result.summary,
    top3.length > 0 ? `\nReasons to look closer:\n${top3.join("\n")}` : "",
    "",
    CLIPBOARD_DISCLAIMER,
  ]
    .filter((l) => l !== undefined)
    .join("\n")
    .trim();

  await navigator.clipboard.writeText(lines);
}
