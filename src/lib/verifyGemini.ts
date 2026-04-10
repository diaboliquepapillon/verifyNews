/** Google Gemini generateContent + shared fact-check + JSON parse (dev: Vite proxy injects API key). */

import { classifyHeadlineRisk, riskTierForPrompt } from "@/lib/riskTier";
import { buildUserMessage, SYSTEM_INSTRUCTION } from "@/lib/verificationPrompt";
import {
  fetchFactCheck,
  logVerificationObservability,
  parseVerificationJson,
  type FactCheckHit,
  type VerificationResult,
  type VerifyProgressPhase,
} from "@/lib/verifyGroq";

const DEFAULT_MODEL = "gemini-2.0-flash";

function getModel(): string {
  return import.meta.env.VITE_GEMINI_MODEL?.trim() || DEFAULT_MODEL;
}

function generateContentPath(model: string): string {
  const m = encodeURIComponent(model);
  return `/api/gemini/v1beta/models/${m}:generateContent`;
}

type GeminiPart = { text?: string };

type GeminiGenerateResponse = {
  error?: { message?: string; code?: number; status?: string };
  promptFeedback?: { blockReason?: string };
  candidates?: Array<{
    content?: { parts?: GeminiPart[] };
    finishReason?: string;
  }>;
};

/** Exported for unit tests — extracts concatenated text from a Gemini REST JSON body. */
export function extractTextFromGeminiResponse(body: unknown): string {
  if (body === null || typeof body !== "object") {
    throw new Error("Empty or invalid API response.");
  }
  const o = body as GeminiGenerateResponse;
  if (o.error?.message) {
    throw new Error(o.error.message);
  }
  const parts = o.candidates?.[0]?.content?.parts;
  const text = parts?.map((p) => (typeof p.text === "string" ? p.text : "")).join("") ?? "";
  const trimmed = text.trim();
  if (trimmed) return trimmed;

  const block = o.promptFeedback?.blockReason;
  const fr = o.candidates?.[0]?.finishReason;
  if (block) {
    throw new Error(`Request blocked (${block}). Try rephrasing the headline.`);
  }
  if (fr && fr !== "STOP") {
    throw new Error(`No usable model text (finish: ${fr}). Try again or shorten the input.`);
  }
  throw new Error("No model text returned.");
}

export async function verifyHeadlineWithGemini(input: {
  headline: string;
  context?: string;
  sourceUrl?: string;
  sourceDomain?: string | null;
  onPhase?: (phase: VerifyProgressPhase) => void;
}): Promise<{ result: VerificationResult; factCheck: FactCheckHit }> {
  const headline = input.headline.trim();
  const { tier: riskTier, tags: riskTags } = classifyHeadlineRisk(headline);
  const riskBlock = riskTierForPrompt(riskTier);

  input.onPhase?.("factcheck");
  const factCheck = await fetchFactCheck(headline);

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

  input.onPhase?.("gemini");

  const model = getModel();
  const res = await fetch(generateContentPath(model), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
      contents: [{ role: "user", parts: [{ text: userContent }] }],
      generationConfig: {
        temperature: 0.08,
        maxOutputTokens: 2800,
        responseMimeType: "application/json",
      },
    }),
  });

  const rawText = await res.text();
  let body: unknown;
  try {
    body = rawText ? JSON.parse(rawText) : {};
  } catch {
    throw new Error(
      `Invalid response from API (${res.status}). For local dev set GEMINI_API_KEY in .env.local and restart the dev server.`,
    );
  }

  if (!res.ok) {
    let msg = `Request failed (${res.status}).`;
    const err = (body as GeminiGenerateResponse).error?.message;
    if (err) msg = err;
    if (res.status === 429) {
      msg = "Rate limit or quota exceeded. Wait a moment and try again.";
    }
    throw new Error(
      `${msg} For local dev set GEMINI_API_KEY in .env.local; for production configure the serverless Gemini proxy (see README).`,
    );
  }

  const text = extractTextFromGeminiResponse(body);
  const result = parseVerificationJson(text, headline);

  logVerificationObservability({
    verdict: result.verdict,
    hadFcHit: factCheck.found,
    riskTier,
    riskTags,
    confidence: result.confidence,
  });

  return { result, factCheck };
}
