"use client";

import { Route, Wallet } from "lucide-react";
import type { TemplateDetailData } from "@/db/queries";
import { UseTemplateButton } from "@/features/templates/use-template-button";
import { formatDistanceKm } from "@/lib/geo";
import { formatCurrency, pluralize } from "@/lib/utils";
import { DetailSaveButton } from "./template-save";

export function RoutePass({
  template,
  signedIn,
  activityCount,
  mappedCount,
  approxDistanceKm,
}: {
  template: TemplateDetailData;
  signedIn: boolean;
  activityCount: number;
  mappedCount: number;
  approxDistanceKm: number | null;
}) {
  return (
    <aside
      aria-labelledby="route-pass-title"
      className="overflow-hidden rounded-[20px] border border-forest/10 bg-forest p-5 text-cream dark:border-cream/15 sm:p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p
          id="route-pass-title"
          className="text-[0.6rem] font-bold uppercase tracking-[0.18em] text-lime"
        >
          Route pass
        </p>
        <span className="rounded-full border border-cream/20 px-2.5 py-1 text-[0.56rem] font-medium uppercase tracking-[0.1em] text-cream/65">
          Per person
        </span>
      </div>

      <p className="nums mt-4 font-heading text-[2.7rem] font-bold leading-none tracking-[-0.055em] text-lime">
        {formatCurrency(template.estimatedBudget)}
      </p>
      <p className="mt-1.5 text-xs text-cream/60">Estimated total budget</p>

      <dl className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-y-3 border-t border-cream/15 pt-4 text-[0.8rem]">
        <dt className="text-cream/60">Duration</dt>
        <dd className="text-right font-medium text-cream">
          {pluralize(template.durationDays, "day")}
        </dd>

        <dt className="text-cream/60">Activities</dt>
        <dd className="nums text-right font-medium text-cream">{activityCount}</dd>

        {approxDistanceKm !== null && (
          <>
            <dt className="inline-flex items-center gap-1.5 text-cream/60">
              <Route aria-hidden className="size-3.5 text-lime" />
              Approx. distance
            </dt>
            <dd className="text-right font-medium text-cream">
              <span className="nums">~{formatDistanceKm(approxDistanceKm)}</span>
              <span className="mt-0.5 block text-[0.58rem] font-normal text-cream/60">
                straight line · {mappedCount} stops
              </span>
            </dd>
          </>
        )}

        <dt className="text-cream/60">Qualified uses</dt>
        <dd className="nums text-right font-medium text-cream">
          {template.usageCount}
        </dd>
      </dl>

      <div className="mt-5 space-y-2.5">
        <UseTemplateButton
          templateId={template.id}
          signedIn={signedIn}
          className="h-12 !rounded-full !bg-lime !px-3 !text-forest hover:!bg-lime-deep"
        />
        <DetailSaveButton className="h-11 w-full !border-cream/25 !bg-transparent !text-cream hover:!border-cream/40 hover:!bg-cream/10" />
      </div>

      <p className="mt-4 flex items-start gap-2 text-[0.66rem] leading-5 text-cream/55">
        <Wallet aria-hidden className="mt-0.5 size-3.5 shrink-0 text-lime" />
        Copying is free. The budget is an estimate, not a booking or a payment.
      </p>
    </aside>
  );
}
