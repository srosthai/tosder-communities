import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function SectionHeading({
  title,
  description,
  href,
  linkLabel,
  eyebrow,
  className,
  align = "left",
  actionAlign = "end",
}: {
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  eyebrow?: string;
  className?: string;
  align?: "left" | "center";
  actionAlign?: "start" | "end";
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between",
        actionAlign === "start" && "sm:items-start",
        align === "center" && "sm:flex-col sm:items-center sm:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className="mb-3 inline-flex items-center gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-travel-deep">
            <span className="size-1.5 rounded-full bg-lime" aria-hidden />
            {eyebrow}
          </p>
        )}
        <h2 className="display text-[clamp(1.9rem,3.4vw,3.1rem)] text-foreground">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-[0.95rem] sm:leading-7">
            {description}
          </p>
        )}
      </div>
      {href && linkLabel && (
        <Link
          href={href}
          className="group inline-flex h-11 shrink-0 items-center gap-2 self-start rounded-full border border-border bg-transparent px-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground/30 hover:bg-muted sm:self-auto"
        >
          {linkLabel}
          <span className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 group-hover:rotate-45">
            <ArrowUpRight className="size-3.5" />
          </span>
        </Link>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  actionHref,
  actionLabel,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-border bg-secondary px-6 py-14 text-center">
      {icon && (
        <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-lime text-forest">
          {icon}
        </div>
      )}
      <h2 className="display text-xl text-foreground">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {actionHref && actionLabel && (
        <Link
          href={actionHref}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          {actionLabel}
          <ArrowUpRight className="size-4" />
        </Link>
      )}
    </div>
  );
}

export function Stat({
  value,
  label,
  accent = false,
}: {
  value: string | number;
  label: string;
  accent?: boolean;
}) {
  return (
    <div>
      <p
        className={cn(
          "font-heading nums text-2xl font-bold tracking-[-0.05em]",
          accent ? "text-warning" : "text-foreground",
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
