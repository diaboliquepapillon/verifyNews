export type ArticlePreviewResult = {
  ok: boolean;
  title: string | null;
  /** 0-1 rough token overlap between headline and page title */
  overlap: number;
  note: string;
};

export async function requestArticlePreview(
  headline: string,
  url: string,
): Promise<ArticlePreviewResult> {
  try {
    const res = await fetch("/api/article-preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ headline: headline.trim(), url: url.trim() }),
    });
    const data = (await res.json()) as ArticlePreviewResult;
    if (data && typeof data.note === "string") return data;
  } catch {
    /* fall through */
  }
  return {
    ok: false,
    title: null,
    overlap: 0,
    note: "Article preview could not be loaded (network or server).",
  };
}
