export default function TemplatesLoading() {
  return (
    <div role="status" aria-label="Loading community travel templates">
      <span className="sr-only">Loading community travel templates…</span>

      <section className="border-b border-border bg-secondary">
        <div className="mx-auto w-full max-w-[1320px] px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10">
          <div className="h-4 w-24 animate-pulse rounded bg-foreground/10" />
          <div className="mt-8 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
            <div>
              <div className="h-4 w-40 animate-pulse rounded bg-foreground/10" />
              <div className="mt-5 space-y-3">
                <div className="h-12 w-4/5 animate-pulse rounded-xl bg-foreground/10 sm:h-16" />
                <div className="h-12 w-3/5 animate-pulse rounded-xl bg-foreground/10 sm:h-16" />
                <div className="h-12 w-2/3 animate-pulse rounded-xl bg-foreground/10 sm:h-16" />
              </div>
              <div className="mt-6 space-y-2">
                <div className="h-4 w-full max-w-lg animate-pulse rounded bg-foreground/10" />
                <div className="h-4 w-4/5 max-w-md animate-pulse rounded bg-foreground/10" />
              </div>
              <div className="mt-6 flex gap-2.5">
                <div className="h-11 w-40 animate-pulse rounded-full bg-foreground/10" />
                <div className="h-11 w-40 animate-pulse rounded-full bg-foreground/10" />
              </div>
            </div>
            <div className="relative hidden h-80 lg:block">
              <div className="absolute left-8 top-4 size-72 animate-pulse rounded-[46%_54%_42%_58%/58%_44%_56%_42%] bg-lavender/70" />
              <div className="absolute left-6 top-0 h-64 w-2/3 animate-pulse rounded-[2.5rem_2.5rem_2.5rem_7rem] border-[10px] border-white bg-lavender/60" />
              <div className="absolute -bottom-2 right-2 size-40 animate-pulse rounded-full border-[8px] border-white bg-lime/40" />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1320px] px-5 pb-20 sm:px-8">
        <div className="relative z-10 -mt-7 rounded-[1.75rem] border border-border bg-card p-3 shadow-card sm:p-4">
          <div className="h-4 w-32 animate-pulse rounded bg-foreground/10" />
          <div className="mt-3 flex gap-2">
            <div className="h-11 flex-1 animate-pulse rounded-xl bg-mist" />
            <div className="h-11 w-24 animate-pulse rounded-full bg-foreground/10" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 md:flex">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-11 w-full animate-pulse rounded-xl bg-mist md:w-40"
              />
            ))}
          </div>
        </div>

        <div className="mt-8 flex items-end justify-between gap-4">
          <div>
            <div className="h-3 w-28 animate-pulse rounded bg-foreground/10" />
            <div className="mt-3 h-8 w-56 animate-pulse rounded bg-foreground/10" />
          </div>
          <div className="hidden h-4 w-52 animate-pulse rounded bg-foreground/10 sm:block" />
        </div>

        <div className="mt-5 grid auto-rows-[260px] grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="col-span-2 row-span-2 animate-pulse rounded-[1.75rem] bg-foreground/10" />
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="animate-pulse rounded-[1.75rem] bg-foreground/10"
            />
          ))}
          <div className="col-span-2 animate-pulse rounded-[1.75rem] bg-lavender/60 lg:col-span-4" />
        </div>

        <div className="mt-12 h-40 animate-pulse rounded-[2rem] bg-secondary" />
      </div>
    </div>
  );
}
