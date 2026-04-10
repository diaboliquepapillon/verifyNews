/** Groq OpenAI-compatible chat completions + Supabase factCheck signal injection. */

import { classifyHeadlineRisk, riskTierForPrompt } from "@/lib/riskTier";
import { SYSTEM_INSTRUCTION, buildUserMessage } from "@/lib/verificationPrompt";

const DEFAULT_MODEL = "llama-3.3-70b-versatile";

export type VerificationVerdict =
  | "likely_true"
  | "likely_false"
  | "unclear"
  | "needs_more_context";

export type VerificationResult = {
  verdict: VerificationVerdict;
  confidence: number;
  summary: string;
  /** Claims anchored in headline wording (preferred). */
  explicitClaims: string[];
  /** Inferences not literally in the headline; label in UI. */
  impliedClaims: string[];
  /** @deprecated Prefer explicitClaims + impliedClaims; kept for backward compatibility with older model output. */
  implicitClaims: string[];
  reasoningSteps: string[];
  /** Sorted HIGH → MED → LOW by the parser */
  riskSignals: string[];
  evidenceThatWouldClarify: string[];
  suggestedChecks: string[];
  caveats: string;
};

export type FactCheckHit = {
  found: boolean;
  publishers: string[];
  verdicts: string[];
  /** Raw proof / summary string from API when present */
  proofText: string;
  /** Related article titles if API returns them */
  relatedTitles: string[];
  /** Pre-formatted string injected into the Groq prompt */
  contextForLLM: string;
};

type GroqChatResponse = {
  choices?: Array<{ message?: { content?: string | null } }>;
  error?: { message?: string };
};

function getModel(): string {
  return import.meta.env.VITE_GROQ_MODEL?.trim() || DEFAULT_MODEL;
}

const CHAT_PATH = "/api/groq/openai/v1/chat/completions";

// ─── Fact-check via Supabase edge function ───────────────────────────────────

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export async function fetchFactCheck(headline: string): Promise<FactCheckHit> {
  const empty: FactCheckHit = {
    found: false,
    publishers: [],
    verdicts: [],
    proofText: "",
    relatedTitles: [],
    contextForLLM: "(No matching fact-checks found in external databases.)",
  };

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) return empty;

  try {
    const res = await fetch(`${SUPABASE_URL}/functions/v1/factCheck`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify({ headline }),
    });

    if (!res.ok) return empty;

    const data = await res.json();

    if (!data || data.error || !data.proof || data.proof.includes("No fact check")) {
      return empty;
    }

    const articles: Array<{ source: string; title?: string }> =
      data.relatedArticles ?? [];
    const publishers = [...new Set(articles.map((a) => a.source).filter(Boolean))];
    const verdicts = data.proof ? [String(data.proof)] : [];
    const relatedTitles = articles
      .map((a) => a.title)
      .filter((t): t is string => typeof t === "string" && t.trim().length > 0);
    const proofText = typeof data.proof === "string" ? data.proof.trim() : "";

    if (publishers.length === 0 && verdicts.length === 0) return empty;

    const lines = [
      "EXTERNAL FACT-CHECK DATA (from Google Fact Check API - treat as evidence, not proof):",
      ...verdicts.map((v: string) => `  - ${v}`),
      publishers.length > 0 ? `  Publishers: ${publishers.join(", ")}` : "",
    ].filter(Boolean);

    return {
      found: true,
      publishers,
      verdicts,
      proofText,
      relatedTitles,
      contextForLLM: lines.join("\n"),
    };
  } catch {
    return empty;
  }
}

// ─── JSON parser ──────────────────────────────────────────────────────────────

function stripJsonFences(text: string): string {
  const t = text.trim();
  const fence = /^```(?:json)?\s*([\s\S]*?)```$/i.exec(t);
  return fence ? fence[1].trim() : t;
}

function stringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is string => typeof x === "string")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function sortRiskSignals(signals: string[]): string[] {
  const rank = (s: string) => {
    const u = s.toUpperCase();
    if (u.startsWith("HIGH")) return 0;
    if (u.startsWith("MED")) return 1;
    if (u.startsWith("LOW")) return 2;
    return 3;
  };
  return [...signals].sort((a, b) => rank(a) - rank(b));
}

function normalizeClaims(
  explicit: string[],
  implied: string[],
  legacy: string[],
  headline: string,
): { explicitClaims: string[]; impliedClaims: string[]; implicitClaims: string[] } {
  let ex = explicit.length > 0 ? explicit : legacy;
  const im = implied;
  if (ex.length === 0) {
    ex = [headline.trim()];
  }
  const implicitClaims = [...ex, ...im];
  return { explicitClaims: ex, impliedClaims: im, implicitClaims };
}

export function parseVerificationJson(text: string, headlineFallback: string): VerificationResult {
  const raw = stripJsonFences(text);
  const data = JSON.parse(raw) as Record<string, unknown>;

  const allowed: VerificationVerdict[] = [
    "likely_true",
    "likely_false",
    "unclear",
    "needs_more_context",
  ];
  const verdict = data.verdict;
  if (!verdict || !allowed.includes(verdict as VerificationVerdict)) {
    throw new Error("Model returned an invalid verdict.");
  }

  let confidence = Number(data.confidence);
  if (!Number.isFinite(confidence) || confidence < 0 || confidence > 100) {
    throw new Error("Model returned an invalid confidence value.");
  }
  confidence = Math.round(confidence);

  const summary = typeof data.summary === "string" ? data.summary.trim() : "";
  if (!summary) throw new Error("Model returned an empty summary.");

  const caveats = typeof data.caveats === "string" ? data.caveats.trim() : "";

  const explicitRaw = stringArray(data.explicitClaims);
  const impliedRaw = stringArray(data.impliedClaims);
  const legacyRaw = stringArray(data.implicitClaims);
  const { explicitClaims, impliedClaims, implicitClaims } = normalizeClaims(
    explicitRaw,
    impliedRaw,
    legacyRaw,
    headlineFallback,
  );

  return {
    verdict: verdict as VerificationVerdict,
    confidence,
    summary,
    explicitClaims,
    impliedClaims,
    implicitClaims,
    reasoningSteps: stringArray(data.reasoningSteps),
    riskSignals: sortRiskSignals(stringArray(data.riskSignals)),
    evidenceThatWouldClarify: stringArray(data.evidenceThatWouldClarify),
    suggestedChecks: stringArray(data.suggestedChecks),
    caveats,
  };
}

export type VerifyProgressPhase = "factcheck" | "groq" | "gemini";

export function logVerificationObservability(payload: {
  verdict: VerificationVerdict;
  hadFcHit: boolean;
  riskTier: string;
  riskTags: string[];
  confidence: number;
}): void {
  // No headline text: safe for aggregate debugging / portfolio demos.
  console.info("[verifynews:obs]", payload);
}

// ─── Main export ──────────────────────────────────────────────────────────────

export async function verifyHeadlineWithGroq(input: {
  headline: string;
  context?: string;
  sourceUrl?: string;
  sourceDomain?: string | null;
  /** Fires when each async phase starts (for UI pipeline alignment). */
  onPhase?: (phase: VerifyProgressPhase) => void;
}): Promise<{ result: VerificationResult; factCheck: FactCheckHit }> {
  const headline = input.headline.trim();
  const { tier: riskTier, tags: riskTags } = classifyHeadlineRisk(headline);
  const riskBlock = riskTierForPrompt(riskTier);

  // 1. Fetch real fact-check data first so Groq can reason about it
  input.onPhase?.("factcheck");
  const factCheck = await fetchFactCheck(headline);

  // 2. Build prompt with fact-check context injected
  const userContent = buildUserMessage(
    headline,
    factCheck.contextForLLM,
    factCheck.found,
    riskBlock,
    riskTags,
    input.context,
    input.sourceUrl,
    input.sourceDomain,
  );

  // 3. Call Groq
  input.onPhase?.("groq");
  const res = await fetch(CHAT_PATH, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: getModel(),
      messages: [
        { role: "system", content: SYSTEM_INSTRUCTION },
        { role: "user", content: userContent },
      ],
      temperature: 0.08,
      max_tokens: 2800,
      response_format: { type: "json_object" },
    }),
  });

  const body = (await res.json()) as GroqChatResponse;

  if (!res.ok) {
    const msg =
      body.error?.message ||
      `Request failed (${res.status}). For local dev set GROQ_API_KEY in .env.local; for production configure the serverless Groq proxy (see README).`;
    throw new Error(msg);
  }

  const text = body.choices?.[0]?.message?.content ?? "";
  if (!String(text).trim()) throw new Error("No model text returned.");

  const result = parseVerificationJson(String(text), headline);

  logVerificationObservability({
    verdict: result.verdict,
    hadFcHit: factCheck.found,
    riskTier,
    riskTags,
    confidence: result.confidence,
  });

  return { result, factCheck };
}
