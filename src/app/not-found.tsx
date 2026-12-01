import Link from "next/link";
import { TosderMark } from "@/components/brand/tosder-mark";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-mist px-5 py-20 text-center">
      <TosderMark className="size-12" />
      <p className="mt-6 text-5xl font-bold tracking-[-0.06em] text-navy">404</p>
      <h1 className="mt-2 text-2xl font-bold tracking-[-0.03em] text-navy">
        This route went off the map.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-slate">
        The page may have moved, or the link is missing a turn. Head back to the
        atlas and start again.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2">
        <Link
          href="/templates"
          className="inline-flex h-10 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Browse templates
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-lg border border-line bg-card px-5 text-sm font-medium text-ink hover:bg-muted"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
