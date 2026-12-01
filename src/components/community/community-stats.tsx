import { Map, Route, Users } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const statItems: Array<{
  key: "travelers" | "templates" | "uses";
  label: string;
  hint: string;
  icon: LucideIcon;
}> = [
  {
    key: "travelers",
    label: "Travelers",
    hint: "people in the community",
    icon: Users,
  },
  {
    key: "templates",
    label: "Published templates",
    hint: "routes ready to borrow",
    icon: Map,
  },
  {
    key: "uses",
    label: "Qualified template uses",
    hint: "routes copied into trips",
    icon: Route,
  },
];

export function CommunityStats({
  travelers,
  templates,
  uses,
  scope,
  monthLabel,
}: {
  travelers: number;
  templates: number;
  uses: number;
  scope: "monthly" | "all-time";
  monthLabel: string;
}) {
  const values = { travelers, templates, uses };

  return (
    <aside
      aria-labelledby="community-stats-heading"
      className="relative overflow-hidden rounded-[1.75rem] bg-forest p-5 text-cream sm:p-6"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-10 -top-12 size-32 rounded-full border-[18px] border-lime/10"
      />

      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-lime">
            The community
          </p>
          <span className="inline-flex items-center rounded-full border border-cream/20 px-2.5 py-1 text-[0.58rem] font-semibold text-cream/80">
            {scope === "monthly" ? monthLabel : "All time"}
          </span>
        </div>

        <h2
          id="community-stats-heading"
          className="display mt-3 text-[clamp(1.65rem,2.6vw,2.05rem)] text-cream"
        >
          By the numbers.
        </h2>

        <dl className="mt-4">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.key}
                className="flex items-center gap-3 border-b border-cream/10 py-3 last:border-0"
              >
                <dt className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-lime/12 text-lime">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-cream/80">
                      {item.label}
                    </span>
                    <span className="mt-0.5 block text-[0.62rem] text-cream/60">
                      {item.hint}
                    </span>
                  </span>
                </dt>
                <dd className="font-heading text-2xl font-bold tabular-nums leading-none text-cream">
                  {String(values[item.key]).padStart(2, "0")}
                </dd>
              </div>
            );
          })}
        </dl>

        <p className="mt-3 text-[0.62rem] leading-5 text-cream/60">
          {scope === "monthly"
            ? "Qualified uses counted for this month only."
            : "Qualified uses counted across every month on TosDer."}
        </p>
      </div>

      <div aria-hidden className="relative z-0 mt-3 h-14 w-full text-lime/20">
        <svg
          viewBox="0 0 360 70"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
          fill="none"
        >
          <path
            d="M0 56c38-20 68-20 99-7 25 11 44 3 68-7 30-12 56-5 79 7 24 13 62 9 114-4v25H0Z"
            fill="currentColor"
          />
          <path
            d="M302 54V31m0 0c-8-8-15-10-23-10 9 2 16 7 20 14m3-4c8-7 16-8 23-7-8 1-14 5-19 11m-4-4c-2-9-1-15 2-22 2 8 2 15 1 22m-30-16c-1-8 2-14 7-19-3 8-3 14-1 20"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M80 58c-1-11 2-18 9-25-4 11-4 18-2 26m-7-9c-10-1-17-4-22-10 9 2 16 4 22 8m0 3c9-2 15-6 19-12-8 3-14 6-19 10"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </aside>
  );
}
