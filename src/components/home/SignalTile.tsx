import { cn } from "@/lib/utils";

export function SignalTile({
  label,
  score,
  note,
  accent,
}: {
  label: string;
  score: number;
  note: string;
  accent: "emerald" | "amber" | "sky" | "teal";
}) {
  const barColour = {
    emerald: "bg-emerald-500",
    amber: "bg-amber-400",
    sky: "bg-sky-500",
    teal: "bg-teal-500",
  }[accent];

  const borderColour = {
    emerald: "border-l-emerald-500",
    amber: "border-l-amber-400",
    sky: "border-l-sky-500",
    teal: "border-l-teal-500",
  }[accent];

  return (
    <div
      className={cn(
        "flex-1 rounded-xl border border-border border-l-4 bg-card px-4 py-3 shadow-sm",
        borderColour,
      )}
    >
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">{score}%</p>
      <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
        <div
          className={cn("h-1.5 rounded-full transition-all duration-700", barColour)}
          style={{ width: `${score}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-muted-foreground">{note}</p>
    </div>
  );
}
