import type { VerificationVerdict } from "@/lib/verifyGroq";

export function VerdictNextStepsCallout({ verdict }: { verdict: VerificationVerdict }) {
  if (verdict === "unclear") {
    return (
      <div className="rounded-xl border border-sky-200 bg-sky-50/80 p-4 dark:border-sky-900 dark:bg-sky-950/40">
        <p className="text-sm font-semibold text-sky-900 dark:text-sky-100">
          What "unclear or mixed" means
        </p>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90">
          <li>Try the suggested checks below — each is something you can do right now.</li>
          <li>If you find a source, paste it into the context box and run again.</li>
          <li>Treat this headline as unproven until you verify elsewhere.</li>
        </ol>
      </div>
    );
  }
  if (verdict === "needs_more_context") {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900 dark:bg-amber-950/35">
        <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">
          What "insufficient information" means
        </p>
        <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90">
          <li>The headline is missing who, when, where, or what exactly happened.</li>
          <li>Add an outlet, date, a link, or a short quote — then check again.</li>
        </ol>
      </div>
    );
  }
  return null;
}
