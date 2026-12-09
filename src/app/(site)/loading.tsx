export default function SiteLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading TosDer" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading…</span>

      <div className="px-5 pb-8 pt-5 lg:hidden">
        <div className="h-3 w-32 rounded bg-foreground/10" />
        <div className="mt-4 h-8 w-[88%] rounded-lg bg-foreground/10" />
        <div className="mt-2 h-8 w-[62%] rounded-lg bg-foreground/10" />
        <div className="mt-4 h-3 w-56 rounded bg-foreground/10" />
        <div className="mt-5 h-[52px] rounded-[17px] border border-border bg-card" />
        <div className="mt-3 flex gap-2">
          <div className="h-9 w-12 rounded-full bg-foreground/15" />
          <div className="h-9 w-24 rounded-full bg-foreground/10" />
          <div className="h-9 w-20 rounded-full bg-foreground/10" />
        </div>
        <div className="mt-4 h-[210px] rounded-[23px] bg-foreground/10" />
        <div className="mt-6 h-6 w-40 rounded bg-foreground/10" />
        <div className="mt-3 flex gap-3">
          <div className="h-36 w-[72%] shrink-0 rounded-2xl bg-foreground/10" />
          <div className="h-36 w-24 shrink-0 rounded-2xl bg-foreground/10" />
        </div>
      </div>

      <section className="relative -mt-[4.75rem] hidden overflow-hidden bg-[#101A15] pb-8 pt-28 sm:-mt-20 sm:pb-10 sm:pt-32 lg:block">
        <div className="relative z-10 mx-auto grid w-full max-w-[1320px] gap-8 px-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-center">
          <div>
            <div className="h-8 w-56 rounded-full bg-white/10" />
            <div className="mt-7 space-y-3">
              <div className="h-16 w-[88%] rounded-xl bg-white/10" />
              <div className="h-16 w-[72%] rounded-xl bg-white/10" />
              <div className="h-16 w-[64%] rounded-xl bg-white/10" />
            </div>
            <div className="mt-6 h-4 w-full max-w-md rounded bg-white/10" />
            <div className="mt-5 flex gap-3">
              <div className="h-12 w-40 rounded-full bg-lime/30" />
              <div className="h-12 w-40 rounded-full bg-white/10" />
            </div>
          </div>
          <div className="mx-auto w-full max-w-[640px] rounded-[42%_58%_46%_54%/48%_42%_58%_52%] bg-white/10" style={{ aspectRatio: "860 / 700" }} />
        </div>
      </section>
    </div>
  );
}
