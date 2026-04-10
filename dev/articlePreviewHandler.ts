/** Dev server + Vercel: shared article preview logic (duplicated in api/article-preview.ts for deploy). */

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

export function headlineTitleOverlap(headline: string, pageTitle: string | null): number {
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

export type ArticlePreviewPayload = {
  ok: boolean;
  title: string | null;
  overlap: number;
  note: string;
};

export async function runArticlePreview(
  headline: string,
  url: string,
): Promise<ArticlePreviewPayload> {
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return { ok: false, title: null, overlap: 0, note: "Invalid URL." };
  }
  if (parsed.protocol !== "https:") {
    return { ok: false, title: null, overlap: 0, note: "Only https:// links are allowed." };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === "localhost" ||
    hostname.startsWith("127.") ||
    hostname.endsWith(".local")
  ) {
    return { ok: false, title: null, overlap: 0, note: "Local URLs are blocked." };
  }

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(parsed.toString(), {
      method: "GET",
      redirect: "follow",
      signal: ctrl.signal,
      headers: {
        "User-Agent": "VerifyNews-ArticlePreview/1.0 (+https://github.com)",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    clearTimeout(timer);
    if (!res.ok) {
      return {
        ok: false,
        title: null,
        overlap: 0,
        note: `Fetch failed (${res.status}).`,
      };
    }
    const ct = res.headers.get("content-type") ?? "";
    if (!ct.includes("text/html") && !ct.includes("application/xhtml")) {
      return {
        ok: false,
        title: null,
        overlap: 0,
        note: "Response is not HTML.",
      };
    }
    const html = (await res.text()).slice(0, 250_000);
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
    return { ok: true, title, overlap, note };
  } catch {
    clearTimeout(timer);
    return {
      ok: false,
      title: null,
      overlap: 0,
      note: "Could not fetch the page (timeout, block, or network).",
    };
  }
}
