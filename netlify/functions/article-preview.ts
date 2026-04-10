import type { Handler } from "@netlify/functions";
import { runArticlePreview } from "../../dev/articlePreviewHandler";

const lastByIp = new Map<string, number>();
const WINDOW_MS = 10_000;

export const handler: Handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: { Allow: "POST" },
      body: "",
    };
  }

  const ip =
    event.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    event.headers["client-ip"] ||
    "unknown";
  const now = Date.now();
  const prev = lastByIp.get(ip) ?? 0;
  if (now - prev < WINDOW_MS) {
    return {
      statusCode: 429,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: false,
        title: null,
        overlap: 0,
        note: "Too many requests. Wait a few seconds.",
      }),
    };
  }
  lastByIp.set(ip, now);

  let body: { headline?: string; url?: string };
  try {
    body = event.body ? JSON.parse(event.body) : {};
  } catch {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: false,
        title: null,
        overlap: 0,
        note: "Invalid JSON body.",
      }),
    };
  }

  const headline = typeof body.headline === "string" ? body.headline : "";
  const url = typeof body.url === "string" ? body.url : "";
  if (!headline.trim() || !url.trim()) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: false,
        title: null,
        overlap: 0,
        note: "headline and url required.",
      }),
    };
  }

  const out = await runArticlePreview(headline, url);
  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(out),
  };
};
