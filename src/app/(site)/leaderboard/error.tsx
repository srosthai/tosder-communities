"use client";

import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw, Trophy } from "lucide-react";

export default function CommunityError({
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
      <span className="flex size-14 items-center justify-center rounded-full bg-lime text-forest">
        <Trophy className="size-6" aria-hidden />
      </span>
      <p className="mt-5 text-[0.62rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
        Community board
      </p>
      <h1 className="display mt-3 text-[clamp(2rem,4.5vw,3.5rem)] text-foreground">
        The board took{" "}
        <br />
        a wrong turn.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
        We could not load the community rankings just now. Try again, or head back
        to the atlas and keep planning.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-sm font-semibold text-cream transition-colors hover:bg-forest-deep"
        >
          <RotateCcw className="size-4" aria-hidden />
          Try again
        </button>
        <Link
          href="/leaderboard"
          className="inline-flex h-11 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-foreground/35 hover:bg-muted"
        >
          Back to community
        </Link>
      </div>
    </div>
  );
}
