import { describe, expect, it } from "vitest";
import { classifyHeadlineRisk, describeRiskTopicsForUi } from "@/lib/riskTier";

describe("classifyHeadlineRisk", () => {
  it("returns standard for bland headline", () => {
    expect(classifyHeadlineRisk("Local library extends hours").tier).toBe("standard");
  });

  it("flags breaking-style wording", () => {
    const r = classifyHeadlineRisk("BREAKING: mayor announces policy");
    expect(r.tier).toBe("elevated");
    expect(r.tags.length).toBeGreaterThan(0);
  });
});

describe("describeRiskTopicsForUi", () => {
  it("returns empty for no tags", () => {
    expect(describeRiskTopicsForUi([])).toBe("");
  });

  it("uses readable labels not snake_case", () => {
    const s = describeRiskTopicsForUi(["breaking_style", "health"]);
    expect(s).toMatch(/Breaking or developing/i);
    expect(s).toMatch(/Health or medical/i);
    expect(s).not.toMatch(/breaking_style/);
  });
});
