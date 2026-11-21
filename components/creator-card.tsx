import Link from "next/link";
import { ArrowUpRight, Route } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getCreator, getCreatorStats, type Creator } from "@/lib/data";
import { cn } from "@/lib/utils";

export function CreatorCard({ creator }: { creator: Creator }) {
  const stats = getCreatorStats(creator.id);

  return (
    <Link
      href={`/user/${creator.id}`}
      className="group relative flex w-[286px] shrink-0 snap-start flex-col rounded-2xl border border-line bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lift sm:w-[304px]"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="size-12 border border-line">
              <AvatarImage src={creator.avatar} alt="" />
              <AvatarFallback>{creator.name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span className="absolute -bottom-1 -right-1 flex size-5 items-center justify-center rounded-full border border-line bg-white text-[0.62rem] font-semibold text-gold-ink">
              {creator.rank}
            </span>
          </div>
          <div>
            <h3 className="text-[0.98rem] font-semibold leading-tight text-ink">
              {creator.name}
            </h3>
            <p className="mt-0.5 text-xs text-stone">{creator.location}</p>
          </div>
        </div>
        <ArrowUpRight className="size-4 text-stone/60 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-teal" />
      </div>

      <div className="mt-5 grid grid-cols-3 divide-x divide-line rounded-xl border border-line/80 bg-sand/60 py-3">
        <div className="px-3">
          <p className="nums font-display text-xl leading-none text-ink">
            {creator.score.toFixed(1)}
          </p>
          <p className="mt-1 text-[0.66rem] text-stone">score</p>
        </div>
        <div className="px-3">
          <p className="nums font-display text-xl leading-none text-ink">
            {stats.routes.length}
          </p>
          <p className="mt-1 text-[0.66rem] text-stone">routes</p>
        </div>
        <div className="px-3">
          <p className="nums font-display text-xl leading-none text-ink">
            {stats.saves}
          </p>
          <p className="mt-1 text-[0.66rem] text-stone">saves</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        {creator.specialties.slice(0, 2).map((specialty) => (
          <span
            key={specialty}
            className="rounded-full bg-teal-soft px-2.5 py-1 text-[0.68rem] font-medium text-teal"
          >
            {specialty}
          </span>
        ))}
      </div>

      <p className="mt-4 flex items-center gap-1.5 text-[0.72rem] text-stone">
        <Route className="size-3.5 text-gold-ink" />
        Ranked by routes used, saves, and traveler notes
      </p>
    </Link>
  );
}

export function CreatorMini({ creatorId }: { creatorId: string }) {
  const creator = getCreator(creatorId);
  if (!creator) return null;

  return (
    <div className="flex items-center gap-2.5">
      <Avatar className="size-8 border border-line">
        <AvatarImage src={creator.avatar} alt="" />
        <AvatarFallback>{creator.name.slice(0, 1)}</AvatarFallback>
      </Avatar>
      <div>
        <p className="text-xs font-medium text-ink">{creator.name}</p>
        <p className="text-[0.68rem] text-stone">Top {creator.rank} creator</p>
      </div>
    </div>
  );
}

export function CreatorRow({
  creator,
  className,
}: {
  creator: Creator;
  className?: string;
}) {
  return (
    <Link
      href={`/user/${creator.id}`}
      className={cn(
        "flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-sand-deep/60",
        className,
      )}
    >
      <Avatar className="size-10 border border-line">
        <AvatarImage src={creator.avatar} alt="" />
        <AvatarFallback>{creator.name.slice(0, 1)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-ink">{creator.name}</p>
        <p className="truncate text-xs text-stone">
          {creator.location} · {creator.score.toFixed(1)} score
        </p>
      </div>
    </Link>
  );
}
