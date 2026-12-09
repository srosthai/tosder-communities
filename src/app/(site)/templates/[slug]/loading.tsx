export default function TemplateDetailLoading() {
  return (
    <div role="status" aria-label="Loading route" className="animate-pulse motion-reduce:animate-none">
      <span className="sr-only">Loading route…</span>
      <div className="px-4 pt-4 lg:hidden">
        <div className="h-[280px] rounded-[1.4rem] bg-foreground/10" />
        <div className="mt-4 h-3 w-24 rounded bg-foreground/10" />
        <div className="mt-3 h-7 w-4/5 rounded-lg bg-foreground/10" />
        <div className="mt-3 h-3 w-40 rounded bg-foreground/10" />
        <div className="mt-5 space-y-3">
          <div className="h-16 rounded-xl bg-foreground/10" />
          <div className="h-16 rounded-xl bg-foreground/10" />
          <div className="h-16 rounded-xl bg-foreground/10" />
        </div>
      </div>
      <div className="mx-auto hidden w-full max-w-[1440px] px-8 py-8 lg:block">
        <div className="h-4 w-40 rounded bg-foreground/10" />
        <div className="mt-4 h-[420px] rounded-[2rem] bg-foreground/10" />
      </div>
    </div>
  );
}
