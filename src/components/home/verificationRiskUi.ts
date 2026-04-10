export function riskDotClass(signal: string): string {
  const u = signal.toUpperCase();
  if (u.startsWith("HIGH")) return "bg-red-500";
  if (u.startsWith("MED")) return "bg-amber-500";
  return "bg-sky-400";
}

export function stripRiskPrefix(signal: string): string {
  return signal.replace(/^(HIGH|MED|LOW):\s*/i, "").trim() || signal;
}

export function riskPillClass(signal: string): string {
  const u = signal.toUpperCase();
  if (u.startsWith("HIGH"))
    return "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200";
  if (u.startsWith("MED"))
    return "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200";
  return "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200";
}
