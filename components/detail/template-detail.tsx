"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronRight,
  Clock3,
  ExternalLink,
  Heart,
  Lightbulb,
  MapPin,
  Moon,
  Share2,
  Sun,
  Sunrise,
  Users,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { useLibrary } from "@/components/providers";
import {
  dayTotal,
  getCreator,
  itineraryTotal,
  money,
  type Template,
  type TimeOfDay,
} from "@/lib/data";
import { cn } from "@/lib/utils";

function TimeIcon({ time }: { time: TimeOfDay }) {
  if (time === "Morning") return <Sunrise className="size-3.5" />;
  if (time === "Afternoon") return <Sun className="size-3.5" />;
  return <Moon className="size-3.5" />;
}

function ActionButton({
  active,
  icon,
  label,
  count,
  onClick,
}: {
  active?: boolean;
  icon: React.ReactNode;
  label: string;
  count?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
        active
          ? "border-gold/40 bg-gold-wash text-gold-ink"
          : "border-line bg-white text-stone hover:border-teal/30 hover:text-teal",
      )}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
      {typeof count === "number" && (
        <span className="nums text-[0.7rem]">{count}</span>
      )}
    </button>
  );
}

export function TemplateDetail({
  template,
  related,
}: {
  template: Template;
  related: Template[];
}) {
  const creator = getCreator(template.creatorId);
  const {
    isLiked,
    isSaved,
    isFollowing,
    isUsed,
    toggleLiked,
    toggleSaved,
    toggleFollow,
    markUsed,
  } = useLibrary();
  const liked = isLiked(template.id);
  const saved = isSaved(template.id);
  const following = creator ? isFollowing(creator.id) : false;
  const used = isUsed(template.id);
  const [usedOpen, setUsedOpen] = useState(false);

  const share = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: template.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      toast("Link copied.", { description: "Send it to whoever is coming." });
    } catch {
      toast("Could not copy the link.", {
        description: "You can copy it from the address bar.",
      });
    }
  };

  const stuckBudget = itineraryTotal(template.itinerary);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-5 pb-32 pt-5 sm:px-8 lg:pb-24">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 overflow-hidden text-xs text-stone"
      >
        <Link
          href="/explore"
          className="inline-flex shrink-0 items-center gap-1 transition-colors hover:text-teal"
        >
          <ArrowLeft className="size-3.5" />
          Explore
        </Link>
        <ChevronRight className="size-3.5 shrink-0 text-stone/50" />
        <Link
          href={`/explore?province=${template.provinceSlug}`}
          className="shrink-0 transition-colors hover:text-teal"
        >
          {template.province}
        </Link>
        <ChevronRight className="size-3.5 shrink-0 text-stone/50" />
        <span className="truncate text-stone">{template.title}</span>
      </nav>

      <div className="mt-6 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-12">
        <div className="min-w-0">
          <figure>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[24px] bg-sand-deep shadow-soft sm:aspect-[16/9]">
              <Image
                src={template.cover}
                alt={template.coverAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 66vw"
                loading="eager"
                preload
                className="object-cover"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
              <Link
                href={`/explore?province=${template.provinceSlug}`}
                className="absolute left-4 top-4 inline-flex h-8 items-center gap-1.5 rounded-full bg-white/94 px-3 text-xs font-medium text-ink shadow-sm backdrop-blur transition-colors hover:bg-white"
              >
                <MapPin className="size-3 text-teal" />
                {template.province}
              </Link>
              <a
                href={template.coverCreditUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-3 right-3 rounded-full bg-ink/60 px-2.5 py-1 text-[0.66rem] text-white/90 backdrop-blur transition-colors hover:text-white"
              >
                Photo: {template.coverCredit}
              </a>
            </div>
          </figure>

          <div className="mt-7">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone">
              <span className="inline-flex items-center gap-1.5 text-teal">
                <span className="size-1.5 rounded-full bg-gold" />
                {template.style}
              </span>
              {template.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-white px-2.5 py-1 ring-1 ring-line">
                  {tag}
                </span>
              ))}
            </div>

            <h1 className="mt-4 max-w-[18ch] font-display text-[clamp(2.25rem,4vw,3.6rem)] leading-[1.02] text-ink">
              {template.title}
            </h1>
            <p className="mt-4 max-w-[62ch] text-[1rem] leading-8 text-stone">
              {template.summary}
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-line py-4 text-sm">
              <span className="inline-flex items-center gap-2 text-ink">
                <Clock3 className="size-4 text-teal" />
                <span className="nums">
                  {template.days} days, {template.nights}{" "}
                  {template.nights === 1 ? "night" : "nights"}
                </span>
              </span>
              <span className="inline-flex items-center gap-2 text-ink">
                <Wallet className="size-4 text-teal" />
                <span className="nums">{money(template.budget)} budget</span>
              </span>
              <span className="inline-flex items-center gap-2 text-ink">
                <Users className="size-4 text-teal" />
                {template.used + (used ? 1 : 0)} travelers used this
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="size-11 border border-line">
                <AvatarImage src={creator?.avatar} alt="" />
                <AvatarFallback>{creator?.name.slice(0, 1)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-semibold text-ink">
                  {creator?.name ?? "TosDer traveler"}
                </p>
                <p className="text-xs text-stone">
                  Top {creator?.rank} creator · {creator?.location}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {creator && (
                <Button
                  variant="outline"
                  className={cn(
                    "h-9 rounded-full px-4 text-xs font-medium",
                    following
                      ? "border-teal/30 bg-teal-soft text-teal-deep hover:bg-teal-soft"
                      : "border-line bg-white text-ink hover:border-teal/30 hover:text-teal",
                  )}
                  onClick={() => {
                    toggleFollow(creator.id);
                    toast(
                      following
                        ? `Unfollowed ${creator.name}.`
                        : `Following ${creator.name}.`,
                    );
                  }}
                >
                  {following ? "Following" : "Follow"}
                </Button>
              )}
              <Link
                href={`/user/${creator?.id ?? "dara-lim"}`}
                className="inline-flex h-9 items-center rounded-full px-3 text-xs font-medium text-stone transition-colors hover:bg-sand-deep hover:text-ink"
              >
                View profile
              </Link>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <ActionButton
              active={liked}
              icon={<Heart className={cn("size-4", liked && "fill-gold text-gold")} />}
              label="Like"
              count={template.likes + (liked ? 1 : 0)}
              onClick={() => toggleLiked(template.id)}
            />
            <ActionButton
              active={saved}
              icon={<Bookmark className={cn("size-4", saved && "fill-current")} />}
              label="Save"
              count={template.saves + (saved ? 1 : 0)}
              onClick={() => toggleSaved(template.id)}
            />
            <ActionButton
              icon={<Share2 className="size-4" />}
              label="Share"
              onClick={share}
            />
          </div>

          <section className="mt-12" aria-labelledby="route-heading">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2
                  id="route-heading"
                  className="font-display text-[clamp(1.9rem,3vw,2.6rem)] leading-tight text-ink"
                >
                  Day by day, at an honest pace.
                </h2>
              </div>
              <p className="nums text-xs text-stone">
                {money(stuckBudget)} of stops listed
              </p>
            </div>

            <div className="mt-8 space-y-10">
              {template.itinerary.map((day) => (
                <section key={day.day} aria-labelledby={`day-${day.day}`}>
                  <div className="flex items-start gap-4">
                    <span className="nums flex size-11 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-gold-wash font-display text-lg text-gold-ink">
                      {String(day.day).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-xs font-medium text-teal">
                        Day {day.day}
                      </p>
                      <h3
                        id={`day-${day.day}`}
                        className="font-display text-[1.55rem] leading-tight text-ink"
                      >
                        {day.title}
                      </h3>
                      <p className="mt-1.5 max-w-[58ch] text-sm leading-6 text-stone">
                        {day.note}
                      </p>
                    </div>
                    <span className="nums ml-auto hidden shrink-0 pt-1 text-xs text-stone sm:block">
                      {money(dayTotal(day))} stops
                    </span>
                  </div>

                  <div className="relative mt-5 pl-5 sm:ml-[21px] sm:pl-8">
                    <span
                      aria-hidden
                      className="thread-draw absolute bottom-4 left-0 top-4 w-px bg-teal/25"
                    />
                    <div className="space-y-4">
                      {day.stops.map((stop) => (
                        <article
                          key={stop.id}
                          className="relative rounded-2xl border border-line bg-white p-5"
                        >
                          <span
                            aria-hidden
                            className="absolute -left-[25px] top-6 size-2.5 rounded-full border-2 border-white bg-teal ring-1 ring-teal/30 sm:-left-[37px]"
                          />
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-teal-soft px-2.5 text-[0.68rem] font-medium text-teal-deep">
                              <TimeIcon time={stop.time} />
                              {stop.time}
                            </span>
                            {stop.duration && (
                              <span className="inline-flex items-center gap-1 text-[0.68rem] text-stone">
                                <Clock3 className="size-3" />
                                {stop.duration}
                              </span>
                            )}
                            <span className="nums ml-auto text-xs font-semibold text-ink">
                              {stop.cost > 0 ? money(stop.cost) : "Included"}
                            </span>
                          </div>

                          <h4 className="mt-3 text-[1.02rem] font-semibold text-ink">
                            {stop.place}
                          </h4>
                          <p className="mt-1.5 max-w-[64ch] text-sm leading-6 text-stone">
                            {stop.description}
                          </p>

                          {stop.tip && (
                            <p className="mt-3 flex items-start gap-2 rounded-xl bg-sand/80 p-3 text-xs leading-5 text-stone">
                              <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-gold-ink" />
                              <span>
                                <span className="font-medium text-ink">Good to know: </span>
                                {stop.tip}
                              </span>
                            </p>
                          )}

                          <a
                            href={stop.mapUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-teal underline decoration-teal/25 underline-offset-4 transition-colors hover:decoration-teal"
                          >
                            Open in Maps
                            <ExternalLink className="size-3" />
                          </a>
                        </article>
                      ))}
                    </div>
                  </div>
                </section>
              ))}
            </div>
          </section>

          <div className="mt-12 rounded-2xl border border-teal/20 bg-teal-soft/60 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <LoomNote />
              <div>
                <p className="text-sm font-semibold text-ink">
                  A route is a starting point, not a test.
                </p>
                <p className="mt-1.5 max-w-[68ch] text-sm leading-6 text-stone">
                  Ask a driver to wait, skip a stop if the day is too hot, or
                  stay for one more coffee. The budget is an estimate, not a
                  promise. Check opening hours and pass prices before you go.
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-soft">
            <div className="relative bg-sand-deep/60 px-5 py-4">
              <div className="flex items-center justify-between">
                <p className="text-[0.68rem] font-semibold text-teal">
                  Route pass
                </p>
                <span className="nums text-[0.68rem] text-stone">
                  {template.province.slice(0, 2).toUpperCase()} ·{" "}
                  {String(template.days).padStart(2, "0")}
                </span>
              </div>
            </div>

            <div className="p-5">
              <p className="text-xs text-stone">On-the-ground budget</p>
              <p className="nums mt-1 font-display text-[2.8rem] leading-none text-ink">
                {money(template.budget)}
              </p>
              <p className="mt-2 text-[0.7rem] leading-5 text-stone">
                Per person, excluding flights and long-distance transport.
              </p>

              <div className="mt-5 grid grid-cols-2 gap-y-3 border-t border-dashed border-line pt-4 text-sm">
                <span className="text-stone">Duration</span>
                <span className="nums text-right text-ink">
                  {template.days}D / {template.nights}N
                </span>
                <span className="text-stone">Travel style</span>
                <span className="text-right text-ink">{template.style}</span>
                <span className="text-stone">Stops listed</span>
                <span className="nums text-right text-ink">
                  {template.itinerary.reduce((n, day) => n + day.stops.length, 0)}
                </span>
                <span className="text-stone">Used by</span>
                <span className="nums text-right text-ink">
                  {template.used + (used ? 1 : 0)} travelers
                </span>
              </div>

              <div className="mt-5 space-y-2.5">
                <Button
                  className={cn(
                    "h-11 w-full rounded-full font-semibold",
                    used
                      ? "bg-teal-soft text-teal-deep hover:bg-teal-soft"
                      : "bg-gold text-ink hover:bg-gold-dark",
                  )}
                  onClick={() => {
                    if (used) {
                      toast("Already marked as used.", {
                        description: "We hope it was a good trip.",
                      });
                      return;
                    }
                    setUsedOpen(true);
                  }}
                >
                  {used ? (
                    <>
                      <Check className="size-4" />
                      You used this route
                    </>
                  ) : (
                    "I used this template"
                  )}
                </Button>
                <Button
                  variant="outline"
                  className={cn(
                    "h-11 w-full rounded-full border-line font-medium",
                    saved && "border-teal/30 bg-teal-soft text-teal-deep",
                  )}
                  onClick={() => toggleSaved(template.id)}
                >
                  <Bookmark className={cn("size-4", saved && "fill-current")} />
                  {saved ? "Saved to your routes" : "Save this route"}
                </Button>
              </div>

              <Separator className="my-5" />

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Avatar className="size-8 border border-line">
                    <AvatarImage src={creator?.avatar} alt="" />
                    <AvatarFallback>{creator?.name.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-xs font-medium text-ink">{creator?.name}</p>
                    <p className="text-[0.66rem] text-stone">Route maker</p>
                  </div>
                </div>
                <Link
                  href={`/user/${creator?.id ?? "dara-lim"}`}
                  className="text-xs font-medium text-teal transition-colors hover:text-teal-deep"
                >
                  Profile
                </Link>
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="font-display text-xl text-ink">More routes</h2>
              <Link
                href="/explore"
                className="text-xs font-medium text-teal hover:text-teal-deep"
              >
                All
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/template/${item.id}`}
                  className="group flex gap-3 rounded-xl p-2 transition-colors hover:bg-white"
                >
                  <div className="relative size-[72px] shrink-0 overflow-hidden rounded-lg bg-sand-deep">
                    <Image
                      src={item.cover}
                      alt={item.coverAlt}
                      fill
                      sizes="72px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="min-w-0 py-0.5">
                    <p className="line-clamp-2 text-[0.82rem] font-medium leading-5 text-ink transition-colors group-hover:text-teal">
                      {item.title}
                    </p>
                    <p className="nums mt-1 text-[0.68rem] text-stone">
                      {item.province} · {item.days} days · {money(item.budget)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <Dialog open={usedOpen} onOpenChange={setUsedOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">
              Mark this route as used?
            </DialogTitle>
            <DialogDescription className="leading-6">
              This adds a small, public signal that the route worked in real
              life. You can change your mind later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              className="h-10 rounded-full border-line"
              onClick={() => setUsedOpen(false)}
            >
              Not yet
            </Button>
            <Button
              className="h-10 rounded-full bg-gold font-semibold text-ink hover:bg-gold-dark"
              onClick={() => {
                markUsed(template.id);
                setUsedOpen(false);
                toast("Route marked as used.", {
                  description: "Thanks for adding the proof.",
                });
              }}
            >
              Yes, I used it
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_32px_-24px_rgba(28,25,23,.4)] backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-lg items-center gap-2.5">
          <div className="mr-auto">
            <p className="text-[0.6rem] text-stone">On the ground</p>
            <p className="nums text-sm font-semibold text-ink">
              {money(template.budget)}
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            aria-label={saved ? "Remove from saved routes" : "Save route"}
            onClick={() => toggleSaved(template.id)}
            className={cn(
              "size-11 shrink-0 rounded-full border-line",
              saved && "border-teal/30 bg-teal-soft text-teal-deep",
            )}
          >
            <Bookmark className={cn("size-4", saved && "fill-current")} />
          </Button>
          <Button
            className={cn(
              "h-11 flex-1 rounded-full font-semibold",
              used
                ? "bg-teal-soft text-teal-deep hover:bg-teal-soft"
                : "bg-gold text-ink hover:bg-gold-dark",
            )}
            onClick={() => {
              if (used) {
                toast("Already marked as used.", {
                  description: "We hope it was a good trip.",
                });
                return;
              }
              setUsedOpen(true);
            }}
          >
            {used ? (
              <>
                <Check className="size-4" />
                Used this route
              </>
            ) : (
              "I used this template"
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}

function LoomNote() {
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-teal ring-1 ring-teal/15">
      <Check className="size-4" />
    </span>
  );
}
