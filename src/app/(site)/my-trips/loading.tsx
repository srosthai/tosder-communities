export default function MyTripsLoading() {
  return (
    <div role="status" aria-label="Loading trips" className="mx-auto w-full max-w-[1280px] animate-pulse px-5 pb-8 pt-5 motion-reduce:animate-none sm:px-8 sm:pt-12">
      <span className="sr-only">Loading trips…</span>
      <div className="h-3 w-32 rounded bg-foreground/10" />
      <div className="mt-3 h-8 w-36 rounded-lg bg-foreground/10" />
      <div className="mt-4 grid h-12 grid-cols-3 gap-1 rounded-xl bg-muted p-1">
        <div className="rounded-lg bg-card" />
        <div className="rounded-lg bg-foreground/5" />
        <div className="rounded-lg bg-foreground/5" />
      </div>
      <div className="mt-4 divide-y divide-border sm:hidden">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="flex items-center gap-3 py-3">
            <div className="size-[4.75rem] rounded-xl bg-foreground/10" />
            <div className="flex-1">
              <div className="h-4 w-40 rounded bg-foreground/10" />
              <div className="mt-2 h-3 w-28 rounded bg-foreground/10" />
            </div>
            <div className="size-10 rounded-full bg-foreground/10" />
          </div>
        ))}
      </div>
      <div className="mt-6 hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-80 rounded-[1.75rem] bg-foreground/10" />
        ))}
      </div>
    </div>
  );
}
