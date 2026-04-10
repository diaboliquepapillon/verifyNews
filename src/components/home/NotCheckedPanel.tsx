import { Info } from "lucide-react";

export function NotCheckedPanel({
  hasSourceUrl,
  articlePreviewAvailable,
}: {
  hasSourceUrl: boolean;
  /** True when article body was fetched (dev server or production API). */
  articlePreviewAvailable: boolean;
}) {
  const items = [
    "Full article body, author byline, and publication date",
    "Images, video, or embedded social posts",
    "Whether the headline matches the article title or lede",
    "Corroboration from a second independent source",
  ];

  return (
    <div className="rounded-xl border border-dashed border-border bg-muted/30 px-4 py-4">
      <div className="flex gap-2">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <div>
          <p className="text-sm font-semibold text-foreground">What we did not check</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            This run used your headline, optional notes, optional domain from the link, and any fact-check
            database match. We did not automatically verify the following:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-xs text-muted-foreground">
            {items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          {hasSourceUrl && !articlePreviewAvailable && (
            <p className="mt-3 text-xs font-medium text-amber-800 dark:text-amber-200">
              You pasted a link, but article preview is not available in this environment or failed to
              load. The URL is used as context only.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
