export default function CreatorLoading() {
  return (
    <div role="status" aria-label="Loading creator" className="animate-pulse px-5 pb-8 pt-4 motion-reduce:animate-none lg:px-8 lg:pt-10">
      <span className="sr-only">Loading creator…</span>
      <div className="mx-auto size-40 rounded-[2rem] bg-foreground/10 sm:size-72" />
      <div className="mx-auto mt-4 h-6 w-40 rounded bg-foreground/10" />
      <div className="mx-auto mt-2 h-3 w-56 rounded bg-foreground/10" />
      <div className="mt-6 space-y-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="h-24 rounded-2xl bg-foreground/10" />
        ))}
      </div>
    </div>
  );
}
