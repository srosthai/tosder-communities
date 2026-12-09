export default function CommunityLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading community leaderboard" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading community leaderboard…</span>

      <div className="px-5 pb-8 pt-4 lg:hidden">
        <div className="h-3 w-24 rounded bg-foreground/10" />
        <div className="mt-3 h-8 w-44 rounded-lg bg-foreground/10" />
        <div className="mt-4 h-10 w-full rounded-xl bg-foreground/10" />
        <div className="mt-5 space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3">
              <div className="size-11 rounded-full bg-foreground/10" />
              <div className="flex-1">
                <div className="h-3 w-28 rounded bg-foreground/10" />
                <div className="mt-2 h-2.5 w-16 rounded bg-foreground/10" />
              </div>
              <div className="h-4 w-8 rounded bg-foreground/10" />
            </div>
          ))}
        </div>
      </div>

      <div className="mx-auto hidden w-full max-w-[1440px] px-8 py-10 lg:block">
        <div className="h-4 w-28 rounded bg-foreground/10" />
        <div className="mt-6 h-16 w-1/2 rounded-xl bg-foreground/10" />
        <div className="mt-8 grid grid-cols-3 gap-4">
          <div className="h-72 rounded-[1.75rem] bg-foreground/10" />
          <div className="h-96 rounded-[1.75rem] bg-foreground/10" />
          <div className="h-72 rounded-[1.75rem] bg-foreground/10" />
        </div>
      </div>
    </div>
  );
}
