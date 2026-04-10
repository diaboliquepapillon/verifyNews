import { ChevronDown } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const WEIGHTS = [
  { signal: "Claim matching (fact checks, archives, entity consistency)", pct: "40%", note: "Highest weight: direct evidence." },
  { signal: "Source credibility (registry, age, prior flags)", pct: "30%", note: "Second: where it was published." },
  { signal: "Language signals (clickbait, extremity, caps)", pct: "20%", note: "Weak alone; never dominate." },
  { signal: "Knowledge graph / entity consistency", pct: "10%", note: "Supporting check." },
] as const;

const TARGET_SCALE = [
  "Verified",
  "Likely true",
  "Unverified",
  "Likely false",
  "False",
] as const;

const STAGES: Array<{
  n: number;
  title: string;
  fullSystem: string[];
  verifynewsToday: string[];
}> = [
  {
    n: 1,
    title: "Ingestion",
    fullSystem: [
      "Normalize URL, extract registrable domain.",
      "Run NER and language ID on headline (and lede if present).",
      "Attach user metadata (time seen, channel).",
    ],
    verifynewsToday: [
      "Headline + optional context + optional article URL.",
      "Domain parsed in the browser when you paste a link (no WHOIS age yet).",
      "Entities and language via the LLM, not a separate NER service.",
    ],
  },
  {
    n: 2,
    title: "Signal extraction",
    fullSystem: [
      "Bias/fact-check reputation DBs and domain registration signals.",
      "Trained or rules-based clickbait and emotional extremity classifiers.",
    ],
    verifynewsToday: [
      "Heuristic and model-based tone checks only.",
      "No live MBFC, NewsGuard, or domain-age API in this demo.",
    ],
  },
  {
    n: 3,
    title: "Claim matching",
    fullSystem: [
      "Google Fact Check Tools API and partner claim databases.",
      "Semantic search over GDELT, archive, or a self-hosted vector index.",
      "Entity grounding against a knowledge graph.",
    ],
    verifynewsToday: [
      "Pattern-style reasoning in the model, not live API hits.",
      "Roadmap: wire Fact Check Tools + vector archive + KG validation.",
    ],
  },
  {
    n: 4,
    title: "Evidence scoring",
    fullSystem: [
      "Normalize each signal to the same scale before blending.",
      "Tune weights on held-out data; claim channel usually leads.",
    ],
    verifynewsToday: [
      "Single calibrated confidence (0 to 100) from the LLM JSON.",
      "Explicit numeric blend is a product goal, not implemented yet.",
    ],
  },
  {
    n: 5,
    title: "Verdict output",
    fullSystem: [
      "Five or more levels plus which signals fired.",
      "Short explanation for readers and audit trail for reviewers.",
    ],
    verifynewsToday: [
      "Four coarse labels mapped to friendly UI copy.",
      "Summary, claims, checks, and caveats in one JSON response.",
    ],
  },
];

function StageBlock({
  stage,
}: {
  stage: (typeof STAGES)[number];
}) {
  return (
    <details
      className={cn(
        "group rounded-xl border border-border bg-card shadow-sm open:shadow-md",
        "transition-shadow duration-200",
      )}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-foreground marker:content-none [&::-webkit-details-marker]:hidden">
        <span>
          Stage {stage.n}: {stage.title}
        </span>
        <ChevronDown
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="space-y-4 border-t border-border px-4 py-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Full system
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-foreground/90">
              {stage.fullSystem.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-800 dark:text-teal-300">
              verifynews (this build)
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1.5 text-sm text-foreground/90">
              {stage.verifynewsToday.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </details>
  );
}

export function AlgorithmExplorer() {
  return (
    <section id="algorithm-explorer" className="scroll-mt-20">
      <Card className="rounded-xl border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            How verification is supposed to work
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">
            Open each stage to see reference pseudocode, what a production stack
            would do, and what verifynews does today. Quality depends on real
            databases and APIs, not the UI alone.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Suggested signal weights (design target)
            </h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Normalize every input to the same scale before multiplying by
              weights. Language-only signals should not outweigh claim-level
              evidence.
            </p>
            <div className="mt-3 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="px-3 py-2 font-semibold">Signal</th>
                    <th className="px-3 py-2 font-semibold">Weight</th>
                    <th className="hidden px-3 py-2 font-semibold sm:table-cell">
                      Note
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {WEIGHTS.map((row) => (
                    <tr key={row.signal} className="border-b border-border last:border-0">
                      <td className="px-3 py-2.5">{row.signal}</td>
                      <td className="whitespace-nowrap px-3 py-2.5 font-medium text-teal-700 dark:text-teal-400">
                        {row.pct}
                      </td>
                      <td className="hidden px-3 py-2.5 text-muted-foreground sm:table-cell">
                        {row.note}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground">
              Target verdict scale (avoid pure true/false)
            </h3>
            <p className="mt-2 flex flex-wrap gap-2">
              {TARGET_SCALE.map((label, i) => (
                <span
                  key={label}
                  className="rounded-full border border-border bg-muted/40 px-3 py-1 text-xs font-medium text-foreground"
                >
                  {i + 1}. {label}
                </span>
              ))}
            </p>
            <p className="mt-2 text-xs text-muted-foreground">
              verifynews currently maps four LLM verdicts to friendly labels. You
              can extend the schema to five levels when the scoring layer is
              real.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-sm font-semibold text-foreground">
              Data sources to plan for
            </h3>
            <ul className="list-inside list-disc space-y-1.5 text-sm text-muted-foreground">
              <li>
                <strong className="text-foreground">Google Fact Check Tools API</strong>{" "}
                and other claim-level APIs.
              </li>
              <li>
                <strong className="text-foreground">MBFC / NewsGuard-style</strong>{" "}
                reputation or allowlist data (licensing applies).
              </li>
              <li>
                <strong className="text-foreground">News archive</strong>{" "}
                (GDELT, commercial aggregators, or self-hosted embeddings).
              </li>
              <li>
                <strong className="text-foreground">Language model</strong>{" "}
                fine-tuned on headline credibility datasets (e.g. LIAR-style)
                for production classifiers.
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-foreground">
              Interactive stages
            </h3>
            {STAGES.map((stage) => (
              <StageBlock key={stage.n} stage={stage} />
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
