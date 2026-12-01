import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { TemplateCardData } from "@/db/queries";
import { CompactTemplateCard } from "@/components/shared/cards";

export function RelatedTemplates({
  province,
  templates,
}: {
  province: string;
  templates: TemplateCardData[];
}) {
  if (templates.length === 0) return null;

  return (
    <section aria-labelledby="related-templates-heading" className="min-w-0">
      <div className="flex items-end justify-between gap-3 border-b border-border pb-3">
        <h2
          id="related-templates-heading"
          className="min-w-0 font-heading text-base font-semibold leading-tight tracking-[-0.03em] text-foreground"
        >
          More templates in {province}
        </h2>
        <Link
          href={`/templates?province=${encodeURIComponent(province)}`}
          className="inline-flex shrink-0 items-center gap-1 text-[0.7rem] font-semibold text-travel-deep transition-colors hover:text-foreground"
        >
          View all
          <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      </div>
      <div className="mt-3 space-y-2">
        {templates.map((template) => (
          <CompactTemplateCard key={template.id} template={template} />
        ))}
      </div>
    </section>
  );
}
