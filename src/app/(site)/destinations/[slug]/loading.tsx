export default function DestinationLoading() {
  return (
    <div role="status" aria-label="Loading destination" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading destination…</span>
      <div className="px-5 pb-8 pt-4 lg:px-8 lg:pt-10">
        <div className="h-3 w-28 rounded bg-foreground/10" />
        <div className="mt-4 h-8 w-48 rounded-lg bg-foreground/10 lg:h-16 lg:w-80" />
        <div className="mt-3 h-3 w-full max-w-sm rounded bg-foreground/10" />
        <div className="mt-5 h-11 w-48 rounded-full bg-foreground/10" />
        <div className="mt-6 h-48 rounded-2xl bg-foreground/10 lg:h-80" />
      </div>
    </div>
  );
}
