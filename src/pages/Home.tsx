import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { AlgorithmExplorer } from "@/components/AlgorithmExplorer";
import { HeadlineForm } from "@/components/home/HeadlineForm";
import { HomeHero } from "@/components/home/HomeHero";
import { HomeSidebar } from "@/components/home/HomeSidebar";
import { VerificationResultSection } from "@/components/home/VerificationResultSection";
import { AppShell, type HistoryItem } from "@/components/layout/AppShell";
import {
  VerificationPipeline,
  type PipelinePhase,
} from "@/components/VerificationPipeline";
import { extractDomain } from "@/lib/extractDomain";
import {
  requestArticlePreview,
  type ArticlePreviewResult,
} from "@/lib/articlePreview";
import { verifyHeadlineWithGemini } from "@/lib/verifyGemini";
import type { FactCheckHit, VerificationResult } from "@/lib/verifyGroq";

const formSchema = z.object({
  headline: z.string().min(1, "Please enter a headline."),
  sourceUrl: z.string().optional(),
  context: z.string().optional(),
});
type FormValues = z.infer<typeof formSchema>;

export default function Home() {
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [factCheck, setFactCheck] = useState<FactCheckHit | null>(null);
  const [caseTitle, setCaseTitle] = useState<string | null>(null);
  const [sourceDomainUsed, setSourceDomainUsed] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [pipelinePhase, setPipelinePhase] = useState<PipelinePhase>("idle");
  const [articlePreview, setArticlePreview] = useState<ArticlePreviewResult | null>(null);
  const [submittedSourceUrl, setSubmittedSourceUrl] = useState<string | undefined>();

  const resultRef = useRef<HTMLElement>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { headline: "", sourceUrl: "", context: "" },
  });

  const verifyMutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const domain = extractDomain(values.sourceUrl);
      const { result: r, factCheck: fc } = await verifyHeadlineWithGemini({
        headline: values.headline,
        context: values.context,
        sourceUrl: values.sourceUrl?.trim() || undefined,
        sourceDomain: domain,
        onPhase: setPipelinePhase,
      });
      return { r, fc, domain, values };
    },
    onMutate: (values) => {
      setResult(null);
      setFactCheck(null);
      setCaseTitle(null);
      setArticlePreview(null);
      setSubmittedSourceUrl(values.sourceUrl?.trim() || undefined);
      setSourceDomainUsed(extractDomain(values.sourceUrl));
      setPipelinePhase("factcheck");
    },
    onSuccess: async ({ r, fc, domain, values }) => {
      setResult(r);
      setFactCheck(fc);
      setCaseTitle(values.headline.trim());
      setSourceDomainUsed(domain);
      const url = values.sourceUrl?.trim();
      if (url) {
        setArticlePreview(await requestArticlePreview(values.headline.trim(), url));
      } else {
        setArticlePreview(null);
      }
      setHistory((prev) =>
        [
          {
            headline: values.headline.trim(),
            verdict: r.verdict,
            confidence: r.confidence,
            submittedAt: Date.now(),
          },
          ...prev,
        ].slice(0, 5),
      );
      requestAnimationFrame(() => {
        resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    },
    onError: (e) => {
      const message = e instanceof Error ? e.message : "Something went wrong.";
      toast.error(message);
    },
    onSettled: () => {
      setPipelinePhase("idle");
    },
  });

  function onSubmit(values: FormValues) {
    verifyMutation.mutate(values);
  }

  function handleHistorySelect(headline: string) {
    form.setValue("headline", headline);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const pending = verifyMutation.isPending;

  return (
    <AppShell history={history} onHistorySelect={handleHistorySelect}>
      <HomeHero />

      <div className="grid gap-8 px-8 py-10 lg:grid-cols-[1fr_minmax(260px,320px)] lg:px-10">
        <div className="space-y-8">
          <HeadlineForm form={form} onSubmit={onSubmit} loading={pending} />

          {pending && (
            <VerificationPipeline
              phase={pipelinePhase}
              hasResult={false}
              sourceDomain={sourceDomainUsed}
              factCheckFound={factCheck?.found}
            />
          )}

          {result && caseTitle && factCheck && (
            <VerificationResultSection
              ref={resultRef}
              caseTitle={caseTitle}
              result={result}
              factCheck={factCheck}
              submittedSourceUrl={submittedSourceUrl}
              articlePreview={articlePreview}
            />
          )}
        </div>

        <HomeSidebar />
      </div>

      <div className="px-8 pb-14 lg:px-10">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center gap-2 py-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
            <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden />
            Advanced: how verification is supposed to work
          </summary>
          <div className="mt-2">
            <AlgorithmExplorer />
          </div>
        </details>
      </div>
    </AppShell>
  );
}
