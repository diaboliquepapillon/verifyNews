import { describe, expect, it } from "vitest";
import { parseVerificationJson, sortRiskSignals } from "@/lib/verifyGroq";

describe("sortRiskSignals", () => {
  it("orders HIGH before MED before LOW", () => {
    expect(sortRiskSignals(["LOW: a", "HIGH: b", "MED: c"])).toEqual([
      "HIGH: b",
      "MED: c",
      "LOW: a",
    ]);
  });

  it("places unknown prefixes after LOW", () => {
    expect(sortRiskSignals(["zzz", "HIGH: x"])).toEqual(["HIGH: x", "zzz"]);
  });
});

describe("parseVerificationJson", () => {
  const minimal = {
    verdict: "likely_true",
    confidence: 72,
    summary: "Looks consistent with typical reporting.",
    explicitClaims: ["Sample claim phrase"],
    impliedClaims: [] as string[],
    implicitClaims: ["Sample claim phrase"],
    reasoningSteps: ["a", "b"],
    riskSignals: ["MED: vague"],
    evidenceThatWouldClarify: [] as string[],
    suggestedChecks: ["Check sources"],
    caveats: "Not legal advice.",
  };

  it("parses valid JSON object", () => {
    const r = parseVerificationJson(JSON.stringify(minimal), "fallback headline");
    expect(r.verdict).toBe("likely_true");
    expect(r.confidence).toBe(72);
    expect(r.riskSignals[0]).toMatch(/^MED:/);
    expect(r.explicitClaims.length).toBeGreaterThan(0);
  });

  it("strips markdown fences", () => {
    const r = parseVerificationJson("```json\n" + JSON.stringify(minimal) + "\n```", "h");
    expect(r.summary).toBe(minimal.summary);
  });

  it("sorts risk signals", () => {
    const copy = {
      ...minimal,
      riskSignals: ["LOW: z", "HIGH: a"],
    };
    const r = parseVerificationJson(JSON.stringify(copy), "h");
    expect(r.riskSignals[0]).toMatch(/^HIGH:/);
  });

  it("throws on invalid verdict", () => {
    expect(() =>
      parseVerificationJson(JSON.stringify({ ...minimal, verdict: "nope" }), "h"),
    ).toThrow(/invalid verdict/);
  });

  it("throws on bad confidence", () => {
    expect(() =>
      parseVerificationJson(JSON.stringify({ ...minimal, confidence: 101 }), "h"),
    ).toThrow(/confidence/);
  });

  it("falls back to headline for explicit claims when arrays empty", () => {
    const noClaims = { ...minimal, explicitClaims: [], implicitClaims: [] };
    const r = parseVerificationJson(JSON.stringify(noClaims), "My headline here");
    expect(r.explicitClaims).toContain("My headline here");
  });
});
