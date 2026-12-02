"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

export default function SiteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-[720px] flex-col items-center justify-center px-5 py-20 text-center">
      <p className="text-sm font-semibold text-travel-deep">Something went wrong</p>
      <h1 className="mt-3 text-3xl font-bold tracking-[-0.04em] text-navy">
        We lost the route for a moment.
      </h1>
      <p className="mt-3 max-w-md text-sm leading-6 text-slate">
        The page could not load. Try again, or go back to the templates and keep
        planning.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          <RotateCcw className="size-4" />
          Try again
        </button>
        <Link
          href="/templates"
          className="inline-flex h-10 items-center rounded-lg border border-line bg-card px-4 text-sm font-medium text-ink hover:bg-muted"
        >
          Back to templates
        </Link>
      </div>
    </div>
  );
}
