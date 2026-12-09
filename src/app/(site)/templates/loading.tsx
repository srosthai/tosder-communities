export default function TemplatesLoading() {
  return (
    <div role="status" aria-label="Loading community travel templates" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading community travel templates…</span>

      <div className="px-5 pb-8 pt-4 lg:hidden">
        <div className="h-3 w-28 rounded bg-foreground/10" />
        <div className="mt-3 h-8 w-40 rounded-lg bg-foreground/10" />
        <div className="mt-4 h-11 w-44 rounded-full bg-foreground/10" />
        <div className="mt-4 h-12 rounded-2xl border border-border bg-card" />
        <div className="mt-3 h-11 rounded-full border border-border bg-card" />
        <div className="mt-5 h-4 w-24 rounded bg-foreground/10" />
        <div className="mt-3 h-56 rounded-[1.4rem] bg-foreground/10" />
        <div className="mt-3 grid grid-cols-2 gap-3">
          <div className="h-44 rounded-[1.4rem] bg-foreground/10" />
          <div className="h-44 rounded-[1.4rem] bg-foreground/10" />
        </div>
      </div>

      <div className="hidden lg:block">
        <section className="border-b border-border bg-secondary">
          <div className="mx-auto w-full max-w-[1320px] px-8 pb-20 pt-10">
            <div className="h-4 w-24 rounded bg-foreground/10" />
            <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <div className="h-4 w-40 rounded bg-foreground/10" />
                <div className="mt-5 space-y-3">
                  <div className="h-16 w-4/5 rounded-xl bg-foreground/10" />
                  <div className="h-16 w-3/5 rounded-xl bg-foreground/10" />
                </div>
              </div>
              <div className="h-80 rounded-[2.5rem] bg-foreground/10" />
            </div>
          </div>
        </section>
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-4 gap-5 px-8 py-10">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-64 rounded-[1.75rem] bg-foreground/10" />
          ))}
        </div>
      </div>
    </div>
  );
}
