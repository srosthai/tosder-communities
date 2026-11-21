import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LoomMark } from "@/components/brand/loom-mark";

export default function NotFound() {
  return (
    <div className="relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden px-5 py-20 text-center">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(201,162,39,0.07),transparent_40%)]" />
      <div className="relative">
        <LoomMark className="mx-auto size-12" />
        <p className="mt-6 font-display text-[clamp(3rem,7vw,5rem)] leading-none text-ink">
          404
        </p>
        <h1 className="mt-3 font-display text-3xl text-ink">
          This route went off the map.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-stone">
          The page may have moved, or the link might be missing a thread. Head
          back to the atlas and start again.
        </p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            className="h-11 rounded-full bg-gold px-5 font-semibold text-ink hover:bg-gold-dark"
            render={<Link href="/explore" />}
          >
            Explore routes
          </Button>
          <Button
            variant="outline"
            className="h-11 rounded-full border-line bg-white px-5"
            render={<Link href="/" />}
          >
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
