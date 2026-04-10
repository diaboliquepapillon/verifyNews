import { cn } from "@/lib/utils";

export function InsightCard({
  title,
  body,
  borderAccent,
}: {
  title: string;
  body: string;
  borderAccent: "teal" | "slate" | "amber";
}) {
  const border = {
    teal: "border-l-teal-500",
    slate: "border-l-slate-500",
    amber: "border-l-amber-500",
  }[borderAccent];

  return (
    <div
      className={cn(
        "flex-1 rounded-xl border border-border border-l-4 bg-card px-4 py-3 shadow-sm",
        border,
      )}
    >
      <p className="text-xs font-medium text-muted-foreground">{title}</p>
      <p className="mt-2 text-sm leading-snug text-foreground">{body}</p>
    </div>
  );
}
