export default function SiteLoading() {
  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 py-10 sm:px-8 sm:py-14">
      <div className="h-4 w-24 animate-pulse rounded bg-mist" />
      <div className="mt-4 h-10 w-full max-w-xl animate-pulse rounded-lg bg-mist" />
      <div className="mt-3 h-5 w-full max-w-lg animate-pulse rounded bg-mist" />
      <div className="mt-8 h-14 w-full animate-pulse rounded-xl bg-mist" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-[360px] animate-pulse rounded-xl border border-line bg-card"
          />
        ))}
      </div>
    </div>
  );
}
