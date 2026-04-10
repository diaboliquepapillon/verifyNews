/** Lightweight headline risk routing for stricter copy and prompts (rules-first, not ML). */

export type RiskTier = "standard" | "elevated";

const ELEVATED_RULES: { tag: string; re: RegExp }[] = [
  { tag: "breaking_style", re: /\bbreaking\b|\bjust in\b|\bdeveloping\b/i },
  { tag: "elections", re: /\belection\b|\bvote\b|\bballot\b|\bpoll\b/i },
  { tag: "conflict_safety", re: /\bwar\b|\battack\b|\bshooting\b|\bbombing\b/i },
  { tag: "self_harm", re: /\b(?:suicide|self[- ]harm)\b/i },
  { tag: "health", re: /\bcancer\b|\bvaccine\b|\bcures?\b|\btreatment\b|\bFDA\b|\bWHO\b/i },
  { tag: "covid", re: /\b(?:covid|coronavirus)\b/i },
  { tag: "crime_legal", re: /\barrest(?:ed)?\b|\bcharged\b|\bindict/i },
  { tag: "migration", re: /\bmigrants?\b|\basylum\b|\bborder\b/i },
  { tag: "minors", re: /\b(?:child|minor|teen)\b.*\b(?:abuse|missing|kidnap)/i },
  { tag: "public_figure_death", re: /\b(?:dies?|dead|death|killed)\b.*\b(?:celebrity|president|minister)\b/i },
];

export function classifyHeadlineRisk(headline: string): {
  tier: RiskTier;
  tags: string[];
} {
  const tags: string[] = [];
  for (const { tag, re } of ELEVATED_RULES) {
    if (re.test(headline)) tags.push(tag);
  }
  const unique = [...new Set(tags)].slice(0, 8);
  return {
    tier: unique.length > 0 ? "elevated" : "standard",
    tags: unique,
  };
}

/** User-facing phrases for matched rule tags (never show snake_case in UI). */
const RISK_TAG_LABELS: Record<string, string> = {
  breaking_style: "Breaking or developing-news style wording",
  elections: "Elections or voting",
  conflict_safety: "Conflict, violence, or safety",
  self_harm: "Self-harm or suicide",
  health: "Health or medical claims",
  covid: "COVID or pandemic",
  crime_legal: "Crime or legal process",
  migration: "Migration or asylum",
  minors: "Children or minors",
  public_figure_death: "Death of a public figure",
};

/**
 * One or two sentences for the screening snapshot. Empty tags yields empty string (caller uses fallback).
 */
export function describeRiskTopicsForUi(tags: string[]): string {
  if (tags.length === 0) return "";
  const labels = tags
    .slice(0, 4)
    .map((t) => RISK_TAG_LABELS[t] ?? t.replace(/_/g, " "));
  const extra = tags.length > 4 ? ` (+${tags.length - 4} more)` : "";
  return `Topics that often need extra care: ${labels.join(", ")}${extra}. Prefer official sources and established reporting.`;
}

export function riskTierForPrompt(tier: RiskTier): string {
  if (tier === "elevated") {
    return `RISK LEVEL: ELEVATED (health, safety, elections, conflict, or breaking-news style wording detected).
- Prefer needs_more_context or unclear when evidence is thin.
- Do not sound definitive without external fact-check data.
- Add a caveat: not for medical or legal decisions.`;
  }
  return "RISK LEVEL: STANDARD. Still avoid overstating certainty without external fact-check data.";
}
