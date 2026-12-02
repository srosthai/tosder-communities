import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function HomeSectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
  tone = "default",
  className,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  href?: string;
  linkLabel?: string;
  tone?: "default" | "inverse";
  className?: string;
}) {
  const inverse = tone === "inverse";

  return (
    <div
      data-scroll-heading
      className={cn(
        "flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-3xl">
        <p
          className={cn(
            "inline-flex items-center gap-2.5 text-[0.66rem] font-bold uppercase tracking-[0.2em]",
            inverse ? "text-lime" : "text-travel-deep",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "size-1.5 rounded-full",
              inverse ? "bg-lime" : "bg-lime ring-1 ring-border",
            )}
          />
          {eyebrow}
        </p>
        <h2
          className={cn(
            "display mt-4 text-[clamp(2.35rem,4.6vw,4.4rem)]",
            inverse ? "text-cream" : "text-foreground",
          )}
        >
          {title}
        </h2>
        {description && (
          <p
            className={cn(
              "mt-4 max-w-xl text-sm leading-7",
              inverse ? "text-cream/75" : "text-muted-foreground",
            )}
          >
            {description}
          </p>
        )}
      </div>

      {href && linkLabel && (
        <Link
          href={href}
          className={cn(
            "group inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border px-4 text-sm font-semibold transition-colors duration-200 sm:self-auto",
            inverse
              ? "border-cream/25 text-cream hover:border-lime/70 hover:text-lime"
              : "border-border text-foreground hover:border-foreground/40 hover:bg-muted",
          )}
        >
          {linkLabel}
          <span
            aria-hidden
            className={cn(
              "arrow-orb flex size-7 items-center justify-center rounded-full",
              inverse ? "bg-lime text-forest" : "bg-primary text-primary-foreground",
            )}
          >
            <ArrowUpRight className="size-3.5" />
          </span>
        </Link>
      )}
    </div>
  );
}
