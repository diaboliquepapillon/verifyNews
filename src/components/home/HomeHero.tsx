export function HomeHero() {
  return (
    <div className="border-b border-border bg-gradient-to-b from-teal-50/50 to-background px-8 py-8 dark:from-teal-950/20 lg:px-10">
      <p className="text-xs font-medium text-teal-700 dark:text-teal-400">verifynews</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
        Slow down before you share
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Get a first-pass screening of a headline: optional fact-check database text when
        configured, plus careful language and pattern flags. This is decision-support, not proof
        something is true or false. Always confirm with primary sources.
      </p>
      <p className="mt-3 text-sm">
        <a
          href="#algorithm-explorer"
          className="font-medium text-teal-700 underline-offset-4 hover:underline dark:text-teal-400"
        >
          How verification is supposed to work
        </a>
      </p>
    </div>
  );
}
