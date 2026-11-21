import Link from "next/link";
import { LoomMark, Wordmark } from "@/components/brand/loom-mark";
import { provinces, templates } from "@/lib/data";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-[#F6F3EC]">
      <div className="mx-auto w-full max-w-[1240px] px-5 py-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="max-w-sm">
            <Wordmark />
            <p className="mt-4 text-sm leading-6 text-stone">
              A community atlas of Cambodia. Real routes, real costs, and the
              small details that make a trip work.
            </p>
            <p className="mt-5 flex items-center gap-2 text-sm text-teal">
              <LoomMark className="size-4" />
              <span className="font-khmer">សួស្តី</span>
              <span className="text-stone">— welcome in.</span>
            </p>
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">Wander</p>
            <ul className="mt-4 space-y-2.5 text-sm text-stone">
              <li>
                <Link className="transition-colors hover:text-teal" href="/explore">
                  Explore templates
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-teal" href="/create">
                  Share a trip
                </Link>
              </li>
              <li>
                <Link className="transition-colors hover:text-teal" href="/profile">
                  Your profile
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">The small print</p>
            <ul className="mt-4 space-y-2.5 text-sm text-stone">
              <li>
                <Link className="transition-colors hover:text-teal" href="/login">
                  Sign in
                </Link>
              </li>
              <li>
                <Link
                  className="transition-colors hover:text-teal"
                  href="/credits"
                >
                  Photo credits
                </Link>
              </li>
              <li className="text-xs leading-5 text-stone">
                Demo product. Routes and creator data are synthetic.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs text-stone sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 TosDer. Made for travelers in Cambodia.</p>
          <p className="nums">
            {provinces.length} provinces · {templates.length} demo routes · 1
            shared atlas
          </p>
        </div>
      </div>
    </footer>
  );
}
