export default function CommunityLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading community leaderboard"
      className="animate-pulse motion-reduce:animate-none"
    >
      <span className="sr-only">Loading community leaderboard…</span>

      <section className="border-b border-border bg-secondary">
        <div className="mx-auto w-full max-w-[1440px] px-5 pb-12 pt-8 sm:px-8 sm:pb-16 sm:pt-10 lg:pb-20">
          <div className="h-4 w-28 rounded bg-foreground/10" />
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.04fr_0.96fr] lg:items-center">
            <div>
              <div className="h-8 w-44 rounded-full bg-foreground/10" />
              <div className="mt-6 space-y-2">
                <div className="h-12 w-[72%] rounded-xl bg-foreground/10 sm:h-16" />
                <div className="h-12 w-[58%] rounded-xl bg-foreground/10 sm:h-16" />
                <div className="h-12 w-[88%] rounded-xl bg-foreground/10 sm:h-16" />
              </div>
              <div className="mt-7 h-5 w-full max-w-sm rounded bg-foreground/10" />
              <div className="mt-2 h-5 w-4/5 max-w-xs rounded bg-foreground/10" />
              <div className="mt-7 flex flex-wrap gap-2">
                <div className="h-11 w-40 rounded-full bg-foreground/15" />
                <div className="h-11 w-28 rounded-full bg-foreground/10" />
              </div>
              <div className="mt-4 h-10 w-full max-w-sm rounded-2xl bg-foreground/10" />
            </div>

            <div className="relative mx-auto h-[330px] w-full max-w-[540px] sm:h-[440px] lg:h-[540px]">
              <div className="absolute right-0 top-0 h-[78%] w-[76%] rounded-[2.5rem_2.5rem_2.5rem_6rem] bg-foreground/10" />
              <div className="absolute left-0 top-[3%] h-[31%] w-[33%] rounded-[1.25rem_1.25rem_3.25rem_1.25rem] bg-foreground/10" />
              <div className="absolute bottom-[1%] left-0 h-[37%] w-[45%] rounded-[1.5rem] bg-foreground/10" />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1440px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
        <div className="grid gap-6 lg:grid-cols-[1.85fr_1fr] lg:gap-8">
          <div className="min-w-0 space-y-7 sm:space-y-8">
            <div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="h-9 w-44 rounded bg-foreground/10" />
                <div className="h-8 w-28 rounded-full bg-foreground/10" />
              </div>
              <div className="mt-5 grid grid-cols-2 items-end gap-2.5 sm:grid-cols-3 sm:gap-3">
                <div className="col-span-2 h-80 rounded-[1.75rem] bg-foreground/10 sm:order-2 sm:col-span-1 sm:h-96" />
                <div className="col-span-1 h-64 rounded-[1.75rem] bg-foreground/10 sm:order-1 sm:h-72" />
                <div className="col-span-1 h-64 rounded-[1.75rem] bg-foreground/10 sm:order-3 sm:h-72" />
              </div>
            </div>

            <div className="overflow-hidden rounded-[1.75rem] border border-border bg-card">
              <div className="px-5 py-5">
                <div className="h-3 w-28 rounded bg-foreground/10" />
                <div className="mt-2 h-6 w-48 rounded bg-foreground/10" />
              </div>
              <div className="h-10 border-y border-border bg-secondary" />
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 border-b border-border px-5 py-4 last:border-0"
                >
                  <div className="h-3 w-6 rounded bg-foreground/10" />
                  <div className="size-10 rounded-full bg-foreground/10" />
                  <div className="flex-1">
                    <div className="h-3 w-32 rounded bg-foreground/10" />
                    <div className="mt-2 h-2.5 w-20 rounded bg-foreground/10" />
                  </div>
                  <div className="h-5 w-8 rounded bg-foreground/10" />
                </div>
              ))}
            </div>

            <div className="h-52 rounded-[1.75rem] bg-muted" />
          </div>

          <div className="min-w-0 space-y-4">
            <div className="h-[390px] rounded-[1.75rem] bg-foreground/15" />
            <div className="h-[360px] rounded-[1.75rem] border border-border bg-card" />
          </div>
        </div>
      </div>
    </div>
  );
}
