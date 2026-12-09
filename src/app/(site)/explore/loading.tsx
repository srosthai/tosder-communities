export default function ExploreLoading() {
  return (
    <div role="status" aria-label="Loading destinations" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading destinations…</span>
      <div className="px-5 pb-8 pt-4 lg:px-8 lg:pt-10">
        <div className="h-3 w-32 rounded bg-foreground/10" />
        <div className="mt-3 h-8 w-36 rounded-lg bg-foreground/10 lg:h-16 lg:w-80" />
        <div className="mt-5 h-12 rounded-2xl border border-border bg-card" />
        <div className="mt-3 h-11 rounded-full border border-border bg-card lg:hidden" />
        <div className="mt-6 h-4 w-28 rounded bg-foreground/10" />
        <div className="mt-4 divide-y divide-border lg:hidden">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 py-3">
              <div className="size-20 rounded-xl bg-foreground/10" />
              <div className="flex-1">
                <div className="h-3 w-16 rounded bg-foreground/10" />
                <div className="mt-2 h-4 w-32 rounded bg-foreground/10" />
                <div className="mt-2 h-3 w-24 rounded bg-foreground/10" />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 hidden grid-cols-4 gap-5 lg:grid">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-56 rounded-2xl bg-foreground/10" />
          ))}
        </div>
      </div>
    </div>
  );
}
