/**
 * Vercel Serverless Function: proxies POST /api/gemini/* to https://generativelanguage.googleapis.com/*
 * Set GEMINI_API_KEY or GOOGLE_API_KEY in the Vercel project environment (never in the client).
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const key =
    process.env.GEMINI_API_KEY?.trim() || process.env.GOOGLE_API_KEY?.trim();
  if (!key) {
    res.status(500).json({
      error: {
        message:
          "GEMINI_API_KEY (or GOOGLE_API_KEY) is not configured on the server.",
      },
    });
    return;
  }

  if (req.method !== "POST") {
    res.status(405).setHeader("Allow", "POST").end();
    return;
  }

  const raw = req.query.slug;
  const segments = Array.isArray(raw) ? raw.join("/") : raw ?? "";
  const targetPath = segments.replace(/^\/+/, "");
  const targetUrl = `https://generativelanguage.googleapis.com/${targetPath}`;

  const r = await fetch(targetUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": key,
    },
    body: typeof req.body === "string" ? req.body : JSON.stringify(req.body ?? {}),
  });

  const text = await r.text();
  const ct = r.headers.get("content-type");
  if (ct) res.setHeader("Content-Type", ct);
  res.status(r.status).send(text);
}
