import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function GuidelineRow({ n, text }: { n: number; text: string }) {
  return (
    <div className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 text-xs font-bold text-white dark:bg-teal-500">
        {n}
      </span>
      <p className="pt-0.5 leading-snug">{text}</p>
    </div>
  );
}

export function HomeSidebar() {
  return (
    <aside className="space-y-6 lg:pt-0">
      <Card className="rounded-xl border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold">Quick tips</CardTitle>
          <CardDescription>Small habits that make checks more useful.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <GuidelineRow n={1} text="Copy the headline exactly as you saw it." />
          <GuidelineRow n={2} text="Add where and when you saw it if you can." />
          <GuidelineRow n={3} text="Use this as a first pass, then confirm with trusted sources." />
          <GuidelineRow n={4} text="A single check is not a verdict — look for corroboration." />
        </CardContent>
      </Card>

      <div className="rounded-xl bg-gradient-to-br from-teal-600 to-sky-600 p-5 text-white shadow-md dark:from-teal-800 dark:to-sky-800">
        <p className="font-semibold">About verifynews</p>
        <p className="mt-2 text-sm leading-relaxed text-white/90">
          Screening only: we may surface database text from your backend, never a guarantee of
          truth. Without a match, you still get cautious language flags and concrete next steps.
        </p>
      </div>
    </aside>
  );
}
