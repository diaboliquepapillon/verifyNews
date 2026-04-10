import type { VerdictIconVariant } from "@/lib/verdictDisplay";
import {
  AlertTriangle,
  BadgeCheck,
  CircleHelp,
  CircleSlash,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";

export function VerdictBannerIcon({
  variant,
  className,
}: {
  variant: VerdictIconVariant;
  className?: string;
}) {
  const common = cn("h-8 w-8 shrink-0", className);
  switch (variant) {
    case "teal":
      return <BadgeCheck className={cn(common, "text-teal-600 dark:text-teal-400")} />;
    case "positive":
      return <BadgeCheck className={cn(common, "text-emerald-600 dark:text-emerald-400")} />;
    case "negative":
      return <CircleSlash className={cn(common, "text-red-600 dark:text-red-400")} />;
    case "caution":
      return <AlertTriangle className={cn(common, "text-amber-600 dark:text-amber-400")} />;
    case "info":
      return <CircleHelp className={cn(common, "text-sky-600 dark:text-sky-400")} />;
    case "neutral":
    default:
      return <Info className={cn(common, "text-slate-600 dark:text-slate-400")} />;
  }
}
