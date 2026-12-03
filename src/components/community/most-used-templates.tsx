import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3 } from "lucide-react";
import type { ScopedTemplateUsage } from "@/db/community-queries";
import { pluralize } from "@/lib/utils";

export function MostUsedTemplates({
  templates,
  scope,
  monthLabel,
}: {
  templates: ScopedTemplateUsage[];
  scope: "monthly" | "all-time";
  monthLabel: string;
}) {
  return (
    <section
      aria-labelledby="most-used-heading"
      className="rounded-[1.75rem] border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.6rem] font-bold uppercase tracking-[0.16em] text-travel-deep">
            Community picks
          </p>
          <h2
            id="most-used-heading"
            className="mt-1.5 font-heading text-lg font-semibold tracking-[-0.035em] text-foreground"
          >
            Most used templates
          </h2>
          <p className="mt-1 text-[0.68rem] text-muted-foreground">
            {scope === "monthly" ? monthLabel : "All time"} · by qualified uses
          </p>
        </div>
        <Link
          href="/templates?sort=most-used"
          className="group inline-flex min-h-11 shrink-0 items-center gap-1.5 text-xs font-semibold text-travel-deep transition-colors hover:text-foreground"
        >
          All templates
          <ArrowUpRight
            className="size-3.5 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </div>

      {templates.length > 0 ? (
        <ol className="mt-3 divide-y divide-border">
          {templates.map((template, index) => (
            <li key={template.id}>
              <Link
                href={`/templates/${template.slug}`}
                className="group flex items-center gap-3 py-3.5 transition-colors hover:text-travel-deep"
              >
                <span className="relative size-[4.5rem] shrink-0 overflow-hidden rounded-2xl bg-mist">
                  <Image
                    src={template.coverImageUrl}
                    unoptimized={template.coverImageUrl.startsWith("/api/media/")}
                    alt=""
                    fill
                    sizes="72px"
                    className="object-cover transition-transform duration-200 group-hover:scale-[1.04]"
                  />
                  <span
                    className="absolute left-1 top-1 flex size-5 items-center justify-center rounded-full bg-forest/85 text-[0.55rem] font-bold text-lime backdrop-blur-sm"
                    aria-hidden
                  >
                    {index + 1}
                  </span>
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-[0.58rem] font-bold uppercase tracking-[0.12em] text-travel-deep">
                    {template.province}
                  </span>
                  <span className="mt-1 line-clamp-2 block font-heading text-[0.92rem] font-semibold leading-[1.2] tracking-[-0.02em] text-foreground transition-colors group-hover:text-travel-deep">
                    {template.title}
                  </span>
                  <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[0.65rem] text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 className="size-3 text-travel-deep" aria-hidden />
                      {pluralize(template.durationDays, "day")}
                    </span>
                    <span aria-hidden>·</span>
                    <span>{pluralize(template.usageCount, "use")}</span>
                  </span>
                </span>

                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-[transform,background-color,border-color,color] duration-200 group-hover:rotate-45 group-hover:border-foreground group-hover:bg-primary group-hover:text-primary-foreground">
                  <ArrowUpRight className="size-3.5" aria-hidden />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-border bg-secondary px-4 py-3 text-xs leading-5 text-muted-foreground">
          {scope === "monthly"
            ? "No templates have qualified uses this month yet."
            : "No templates have qualified uses yet."}{" "}
          <Link
            href="/templates"
            className="font-semibold text-travel-deep underline-offset-4 hover:underline"
          >
            Browse templates
          </Link>
        </p>
      )}
    </section>
  );
}
