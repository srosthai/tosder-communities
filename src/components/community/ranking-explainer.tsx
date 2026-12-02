import { Info } from "lucide-react";

export function RankingExplainer() {
  return (
    <section
      aria-labelledby="ranking-how-heading"
      className="rounded-[1.75rem] bg-accent p-5 sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-forest text-lime">
          <Info className="size-4" aria-hidden />
        </span>
        <h2
          id="ranking-how-heading"
          className="font-heading text-base font-semibold tracking-[-0.03em] text-foreground"
        >
          How ranking works
        </h2>
      </div>

      <ul className="mt-4 space-y-2.5 text-xs leading-5 text-foreground/75">
        <li className="flex gap-2.5">
          <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground" aria-hidden />
          <span>
            A qualified use is a signed-in traveler copying a published template
            into My Trips.
          </span>
        </li>
        <li className="flex gap-2.5">
          <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground" aria-hidden />
          <span>
            Self-use is excluded, and duplicate copies of the same template do not
            count.
          </span>
        </li>
        <li className="flex gap-2.5">
          <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground" aria-hidden />
          <span>
            Each traveler counts once per source template each month.
          </span>
        </li>
        <li className="flex gap-2.5">
          <span className="mt-2 size-1 shrink-0 rounded-full bg-foreground" aria-hidden />
          <span>Likes break ties when creators share the same number of uses.</span>
        </li>
      </ul>
    </section>
  );
}
