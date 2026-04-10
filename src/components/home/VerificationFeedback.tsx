import { ThumbsDown, ThumbsUp } from "lucide-react";
import { toast } from "sonner";

/** Lightweight qualitative signal for future eval (localStorage only for now). */
export function VerificationFeedback({ headlineSnippet }: { headlineSnippet: string }) {
  function save(kind: "up" | "down") {
    try {
      const key = "verifynews_feedback_log";
      const prev = JSON.parse(localStorage.getItem(key) || "[]") as unknown[];
      const entry = { t: Date.now(), kind, h: headlineSnippet.slice(0, 80) };
      localStorage.setItem(key, JSON.stringify([entry, ...prev].slice(0, 50)));
      toast.success(kind === "up" ? "Thanks — noted as useful." : "Thanks — we'll use this to tighten copy.");
    } catch {
      toast.error("Could not save feedback.");
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-muted/20 px-3 py-2 text-xs text-muted-foreground">
      <span>Was this read useful?</span>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 font-medium text-foreground hover:bg-muted"
        onClick={() => save("up")}
      >
        <ThumbsUp className="h-3.5 w-3.5" aria-hidden />
        Yes
      </button>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 font-medium text-foreground hover:bg-muted"
        onClick={() => save("down")}
      >
        <ThumbsDown className="h-3.5 w-3.5" aria-hidden />
        No
      </button>
    </div>
  );
}
