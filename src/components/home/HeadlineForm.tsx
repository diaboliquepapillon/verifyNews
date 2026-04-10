import type { UseFormReturn } from "react-hook-form";
import { Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export type HeadlineFormValues = {
  headline: string;
  sourceUrl?: string;
  context?: string;
};

export function HeadlineForm({
  form,
  onSubmit,
  loading,
}: {
  form: UseFormReturn<HeadlineFormValues>;
  onSubmit: (values: HeadlineFormValues) => void;
  loading: boolean;
}) {
  return (
    <section id="case-intake">
      <Card className="overflow-hidden rounded-xl border-border shadow-md">
        <div className="h-1 w-full bg-gradient-to-r from-teal-500 to-sky-500" aria-hidden />
        <CardHeader className="border-b border-border bg-muted/30 pb-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-100 dark:bg-teal-950/50">
              <ShieldCheck className="h-5 w-5 text-teal-700 dark:text-teal-400" />
            </div>
            <div>
              <CardTitle className="text-lg font-semibold">Headline screening</CardTitle>
              <CardDescription className="mt-1 text-sm leading-relaxed">
                First-pass read only. Paste the headline exactly as you saw it (including punctuation).
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <div className="space-y-2">
              <Label htmlFor="headline" className="text-sm font-medium">
                Headline
              </Label>
              <Input
                id="headline"
                placeholder="e.g. Government announces new fuel policy"
                className="h-11 rounded-lg"
                {...form.register("headline")}
              />
              {form.formState.errors.headline && (
                <p className="text-sm text-destructive">
                  {form.formState.errors.headline.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="sourceUrl" className="text-sm font-medium">
                Article link{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <p className="text-xs text-muted-foreground">
                Used for domain context and, when preview works, the page title only. We do not read the
                full article body here unless preview succeeds.
              </p>
              <Input
                id="sourceUrl"
                type="url"
                inputMode="url"
                placeholder="https://example.com/article"
                className="h-11 rounded-lg"
                {...form.register("sourceUrl")}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="context" className="text-sm font-medium">
                Extra context{" "}
                <span className="font-normal text-muted-foreground">(optional)</span>
              </Label>
              <Textarea
                id="context"
                placeholder="Where you saw it, outlet, date, or a short quote. We do not fetch the page from the link automatically unless article preview runs."
                rows={3}
                className="resize-none rounded-lg"
                {...form.register("context")}
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="h-11 w-full rounded-lg bg-teal-600 text-sm font-semibold hover:bg-teal-700 dark:bg-teal-500 dark:hover:bg-teal-600"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                  Working…
                </>
              ) : (
                "Get a first-pass read"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </section>
  );
}
