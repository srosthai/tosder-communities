import type { ReactNode } from "react";
import Link from "next/link";
import { Wordmark } from "@/components/brand/loom-mark";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-sand">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_12%,rgba(201,162,39,0.08),transparent_36%)]" />
      <div className="pointer-events-none absolute -right-20 top-24 hidden size-[420px] rounded-full border border-gold/15 lg:block" />
      <div className="pointer-events-none absolute -left-24 bottom-10 hidden size-[300px] rounded-full border border-teal/10 lg:block" />

      <header className="relative z-10 mx-auto flex w-full max-w-[1240px] items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" aria-label="TosDer home">
          <Wordmark />
        </Link>
        <Link
          href="/explore"
          className="text-xs font-medium text-stone transition-colors hover:text-teal"
        >
          Back to Explore
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-5 py-8">
        {children}
      </main>

      <footer className="relative z-10 px-5 py-5 text-center text-[0.66rem] text-stone">
        Real routes, shared by travelers. Photography via Wikimedia Commons.
      </footer>
    </div>
  );
}
