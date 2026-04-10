/**
 * Vercel: POST /api/article-preview { headline, url } — fetch HTML title only, compare overlap.
 * Rate-limit per IP via simple in-function throttle (best-effort on serverless).
 */
import type { VercelRequest, VercelResponse } from "@vercel/node";

const lastByIp = new Map<string, number>();
const WINDOW_MS = 10_000;

function tokenize(s: string): Set<string> {
  const words = s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
  return new Set(words);
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 0;
  let inter = 0;
  for (const x of a) {
    if (b.has(x)) inter += 1;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function headlineTitleOverlap(headline: string, pageTitle: string | null): number {
  if (!pageTitle?.trim()) return 0;
  return jaccard(tokenize(headline), tokenize(pageTitle));
}

function decodeBasicEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.status(405).setHeader("Allow", "POST").end();
    return;
  }

  const ip =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0]?.trim() ||
    req.socket?.remoteAddress ||
    "unknown";
  const now = Date.now();
  const prev = lastByIp.get(ip) ?? 0;
  if (now - prev < WINDOW_MS) {
    res.status(429).json({ ok: false, title: null, overlap: 0, note: "Too many requests. Wait a few seconds." });
    return;
  }
  lastByIp.set(ip, now);

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body ?? {};
  const headline = typeof body.headline === "string" ? body.headline : "";
  const url = typeof body.url === "string" ? body.url : "";
  if (!headline.trim() || !url.trim()) {
    res.status(400).json({ ok: false, title: null, overlap: 0, note: "headline and url required." });
    return;
  }

  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    res.status(400).json({ ok: false, title: null, overlap: 0, note: "Invalid URL." });
    return;
  }
  if (parsed.protocol !== "https:") {
    res.status(400).json({ ok: false, title: null, overlap: 0, note: "Only https:// links are allowed." });
    return;
  }
  const hostname = parsed.hostname.toLowerCase();
  if (hostname === "localhost" || hostname.startsWith("127.") || hostname.endsWith(".local")) {
    res.status(400).json({ ok: false, title: null, overlap: 0, note: "Local URLs are blocked." });
    return;
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "User-Agent": "VerifyNews-ArticlePreview/1.0",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timer);
    if (!r.ok) {
      res.status(200).json({
        ok: false,
        title: null,
        overlap: 0,
        note: `Fetch failed (${r.status}).`,
      });
      return;
    }
    const ct = r.headers.get("content-type") ?? "";
    if (!ct.includes("text/html") && !ct.includes("application/xhtml")) {
      res.status(200).json({
        ok: false,
        title: null,
        overlap: 0,
        note: "Response is not HTML.",
      });
      return;
    }
    const html = (await r.text()).slice(0, 250_000);
    const titleMatch = html.match(/<title[^>]*>([^<]{1,400})<\/title>/i);
    const rawTitle = titleMatch?.[1] ?? null;
    const title = rawTitle ? decodeBasicEntities(rawTitle) : null;
    const overlap = headlineTitleOverlap(headline, title);
    let note =
      "Page title extracted for a quick comparison with your headline. This is not proof of accuracy.";
    if (title && overlap >= 0.35) {
      note =
        "The page title and headline share several distinctive words. Still read the full article.";
    } else if (title && overlap < 0.15) {
      note =
        "The page title differs from the headline. Headlines are often rewritten; compare the body yourself.";
    }
    res.status(200).json({ ok: true, title, overlap, note });
  } catch {
    clearTimeout(timer);
    res.status(200).json({
      ok: false,
      title: null,
      overlap: 0,
      note: "Could not fetch the page (timeout, block, or network).",
    });
  }
}
