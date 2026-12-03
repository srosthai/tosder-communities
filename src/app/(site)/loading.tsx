export default function SiteLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading TosDer"
      className="animate-pulse motion-reduce:animate-none"
    >
      <span className="sr-only">Loading…</span>
      <section className="relative -mt-[4.75rem] overflow-hidden bg-[#101A15] pb-8 pt-28 sm:-mt-20 sm:pb-10 sm:pt-32">
        <div className="relative z-10 mx-auto grid w-full max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-center">
          <div className="order-2 lg:order-1">
            <div className="hidden h-8 w-56 rounded-full bg-white/10 lg:block" />
            <div className="space-y-3 lg:mt-7">
              <div className="h-12 w-[88%] rounded-xl bg-white/10 sm:h-16" />
              <div className="h-12 w-[72%] rounded-xl bg-white/10 sm:h-16" />
              <div className="h-12 w-[64%] rounded-xl bg-white/10 sm:h-16" />
            </div>
            <div className="mt-6 h-4 w-full max-w-md rounded bg-white/10" />
            <div className="mt-2 h-4 w-4/5 max-w-sm rounded bg-white/10" />
            <div className="mt-5 flex w-full items-center justify-between gap-3 lg:mt-7 lg:w-auto lg:justify-start">
              <div className="h-12 w-40 rounded-full bg-lime/30" />
              <div className="h-12 w-40 rounded-full bg-white/10" />
            </div>
          </div>

          <div className="order-1 mx-auto w-full max-w-[720px] lg:order-2">
            <div
              className="mx-auto w-full max-w-[640px] rounded-[42%_58%_46%_54%/48%_42%_58%_52%] bg-white/10"
              style={{ aspectRatio: "860 / 700" }}
            />
            <div className="mx-auto mt-4 h-3 w-56 rounded bg-white/10" />
          </div>
        </div>

        <div className="relative z-10 mx-auto mt-8 w-full max-w-[1240px] px-4 sm:px-8">
          <div className="rounded-[1.5rem] border border-white/10 bg-white/5 p-5 sm:p-6">
            <div className="h-6 w-40 rounded bg-white/10" />
            <div className="mt-5 h-12 w-full rounded-2xl bg-white/10" />
          </div>
        </div>
      </section>
    </div>
  );
}
