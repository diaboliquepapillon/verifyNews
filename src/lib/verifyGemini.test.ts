import { describe, expect, it } from "vitest";
import { extractTextFromGeminiResponse } from "@/lib/verifyGemini";

describe("extractTextFromGeminiResponse", () => {
  it("concatenates parts text", () => {
    const text = extractTextFromGeminiResponse({
      candidates: [{ content: { parts: [{ text: '{"verdict":' }, { text: '"likely_true"}' }] } }],
    });
    expect(text).toBe('{"verdict":"likely_true"}');
  });

  it("throws on API error field", () => {
    expect(() =>
      extractTextFromGeminiResponse({ error: { message: "Invalid API key" } }),
    ).toThrow(/Invalid API key/);
  });

  it("throws when blocked", () => {
    expect(() =>
      extractTextFromGeminiResponse({
        promptFeedback: { blockReason: "SAFETY" },
        candidates: [],
      }),
    ).toThrow(/blocked/i);
  });

  it("throws on empty body", () => {
    expect(() => extractTextFromGeminiResponse(null)).toThrow(/invalid/i);
  });
});
