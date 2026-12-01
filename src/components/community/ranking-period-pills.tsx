import Link from "next/link";
import { CalendarDays, History } from "lucide-react";
import { cn } from "@/lib/utils";

export function RankingPeriodPills({
  scope,
  monthLabel,
}: {
  scope: "monthly" | "all-time";
  monthLabel: string;
}) {
  return (
    <nav aria-label="Ranking period" className="flex flex-wrap items-center gap-2">
      <Link
        href="/leaderboard?scope=monthly"
        aria-current={scope === "monthly" ? "page" : undefined}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-200",
          scope === "monthly"
            ? "bg-primary text-primary-foreground"
            : "border border-border bg-secondary text-foreground hover:border-foreground/35 hover:bg-card",
        )}
      >
        <CalendarDays className="size-4" aria-hidden />
        {monthLabel}
      </Link>
      <Link
        href="/leaderboard?scope=all-time"
        aria-current={scope === "all-time" ? "page" : undefined}
        className={cn(
          "inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-200",
          scope === "all-time"
            ? "bg-primary text-primary-foreground"
            : "border border-border bg-secondary text-foreground hover:border-foreground/35 hover:bg-card",
        )}
      >
        <History className="size-4" aria-hidden />
        All time
      </Link>
    </nav>
  );
}
