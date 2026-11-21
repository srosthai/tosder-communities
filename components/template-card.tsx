"use client";

import Image from "next/image";
import Link from "next/link";
import { Bookmark, Clock3, Heart, MapPin, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useLibrary } from "@/components/providers";
import { getCreator, money, type Template } from "@/lib/data";
import { cn } from "@/lib/utils";

export function TemplateCard({
  template,
  variant = "default",
  className,
}: {
  template: Template;
  variant?: "default" | "featured" | "compact";
  className?: string;
}) {
  const creator = getCreator(template.creatorId);
  const { isSaved, isLiked, toggleSaved } = useLibrary();
  const saved = isSaved(template.id);
  const liked = isLiked(template.id);

  const href = `/template/${template.id}`;

  if (variant === "compact") {
    return (
      <article
        className={cn(
          "group relative flex gap-4 overflow-hidden rounded-2xl border border-line bg-white p-3 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift",
          className,
        )}
      >
        <Link
          href={href}
          className="relative block aspect-square w-28 shrink-0 overflow-hidden rounded-xl bg-sand-deep sm:w-32"
          aria-label={`Open ${template.title}`}
        >
          <Image
            src={template.cover}
            alt={template.coverAlt}
            fill
            sizes="128px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col py-1 pr-1">
          <p className="flex items-center gap-1 text-xs text-stone">
            <MapPin className="size-3 text-teal" />
            {template.province}
          </p>
          <h3 className="mt-1.5 text-[0.98rem] font-semibold leading-snug text-ink">
            <Link href={href} className="transition-colors hover:text-teal">
              {template.title}
            </Link>
          </h3>
          <p className="mt-1 text-xs leading-5 text-stone line-clamp-2">
            {template.summary}
          </p>
          <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-xs text-stone">
            <span className="nums flex items-center gap-1.5">
              <Clock3 className="size-3" /> {template.days} days
            </span>
            <span className="nums flex items-center gap-1.5 text-teal">
              <Wallet className="size-3" /> {money(template.budget)}
            </span>
          </div>
        </div>
      </article>
    );
  }

  const featured = variant === "featured";

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lift",
        className,
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden bg-sand-deep",
          featured ? "aspect-[16/10]" : "aspect-[4/3]",
        )}
      >
        <Link
          href={href}
          className="absolute inset-0 z-0"
          aria-label={`Open ${template.title}`}
        >
          <Image
            src={template.cover}
            alt={template.coverAlt}
            fill
            sizes={
              featured
                ? "(max-width: 768px) 100vw, 55vw"
                : "(max-width: 768px) 100vw, (max-width: 1200px) 45vw, 30vw"
            }
            className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.035]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent opacity-60" />
        </Link>

        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3.5">
          <Link
            href={`/explore?province=${template.provinceSlug}`}
            className="pointer-events-auto inline-flex h-7 items-center gap-1.5 rounded-full bg-white/93 px-3 text-xs font-medium text-ink shadow-sm backdrop-blur transition-colors hover:bg-white"
          >
            <MapPin className="size-3 text-teal" />
            {template.province}
          </Link>
          <button
            type="button"
            aria-label={saved ? "Remove from saved routes" : "Save route"}
            aria-pressed={saved}
            onClick={() => {
              toggleSaved(template.id);
              toast(
                saved ? "Removed from saved routes." : "Saved to your routes.",
                { description: saved ? undefined : template.title },
              );
            }}
            className={cn(
              "pointer-events-auto flex size-8 items-center justify-center rounded-full border border-white/60 bg-white/93 text-ink shadow-sm backdrop-blur transition-colors hover:bg-white",
              saved && "bg-gold text-ink hover:bg-gold",
            )}
          >
            <Bookmark className={cn("size-4", saved && "fill-current")} />
          </button>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-3 p-3.5">
          <span className="nums inline-flex h-7 items-center gap-1.5 rounded-full bg-ink/65 px-2.5 text-xs font-medium text-white backdrop-blur-sm">
            <Clock3 className="size-3" />
            {template.days} days · {template.nights} {template.nights === 1 ? "night" : "nights"}
          </span>
          <span className="nums inline-flex h-7 items-center gap-1 rounded-full bg-white/93 px-2.5 text-xs font-semibold text-ink shadow-sm">
            <Wallet className="size-3 text-teal" />
            {money(template.budget)}
          </span>
        </div>
      </div>

      <div className={cn("flex flex-1 flex-col", featured ? "p-6" : "p-5")}>
        <div className="flex items-center gap-2 text-xs text-stone">
          <span className="inline-flex items-center gap-1.5 text-teal">
            <span className="size-1.5 rounded-full bg-gold" />
            {template.style}
          </span>
          <span aria-hidden>·</span>
          <span>{template.tags[0]}</span>
        </div>

        <h3
          className={cn(
            "mt-2.5 font-semibold leading-[1.28] text-ink",
            featured ? "text-[1.45rem] sm:text-[1.6rem]" : "text-[1.06rem]",
          )}
        >
          <Link href={href} className="transition-colors hover:text-teal">
            {template.title}
          </Link>
        </h3>

        <p
          className={cn(
            "mt-2 leading-6 text-stone",
            featured ? "text-sm line-clamp-2" : "text-[0.82rem] line-clamp-2",
          )}
        >
          {template.summary}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="flex min-w-0 items-center gap-2">
            <Avatar className="size-7 border border-line">
              <AvatarImage src={creator?.avatar} alt="" />
              <AvatarFallback>{creator?.name.slice(0, 1)}</AvatarFallback>
            </Avatar>
            <span className="truncate text-xs text-stone">
              by{" "}
              <span className="font-medium text-ink">
                {creator?.name ?? "TosDer traveler"}
              </span>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-3 text-xs text-stone">
            <span className="nums inline-flex items-center gap-1">
              <Heart
                className={cn("size-3.5", liked && "fill-gold text-gold")}
              />
              {template.likes + (liked ? 1 : 0)}
            </span>
            <span className="nums inline-flex items-center gap-1">
              <Bookmark className="size-3.5" />
              {template.saves + (saved ? 1 : 0)}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
