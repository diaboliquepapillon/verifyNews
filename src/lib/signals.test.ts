import { describe, expect, it } from "vitest";
import {
  countRiskSeverity,
  externalEvidenceSummary,
  getExternalEvidenceLevel,
  rhetoricFlagsSummary,
} from "@/lib/signals";
import type { FactCheckHit, VerificationResult } from "@/lib/verifyGroq";

function baseResult(over: Partial<VerificationResult> = {}): VerificationResult {
  return {
    verdict: "likely_true",
    confidence: 70,
    summary: "s",
    explicitClaims: [],
    impliedClaims: [],
    implicitClaims: [],
    reasoningSteps: [],
    riskSignals: [],
    evidenceThatWouldClarify: [],
    suggestedChecks: [],
    caveats: "",
    ...over,
  };
}

const emptyFc: FactCheckHit = {
  found: false,
  publishers: [],
  verdicts: [],
  proofText: "",
  relatedTitles: [],
  contextForLLM: "",
};

describe("getExternalEvidenceLevel", () => {
  it("returns none when no hit", () => {
    expect(getExternalEvidenceLevel(baseResult(), emptyFc)).toBe("none");
  });
});

describe("externalEvidenceSummary", () => {
  it("explains none state", () => {
    const s = externalEvidenceSummary("none");
    expect(s.title).toContain("Fact-check");
    expect(s.body).toMatch(/does not mean/i);
  });
});

describe("countRiskSeverity", () => {
  it("counts prefixes", () => {
    const c = countRiskSeverity(
      baseResult({ riskSignals: ["HIGH: a", "MED: b", "LOW: c"] }),
    );
    expect(c).toEqual({ high: 1, med: 1, low: 1 });
  });
});

describe("rhetoricFlagsSummary", () => {
  it("notes empty is not proof of truth", () => {
    expect(rhetoricFlagsSummary(baseResult())).toMatch(/not evidence the claim is true/i);
  });
});
