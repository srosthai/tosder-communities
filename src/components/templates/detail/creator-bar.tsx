"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock3, Pencil, Users } from "lucide-react";
import type { TemplateDetailData } from "@/db/queries";
import { LikeTemplateButton } from "@/features/engagement/engagement-buttons";
import { UseTemplateButton } from "@/features/templates/use-template-button";
import { initials, pluralize } from "@/lib/utils";
import { DetailSaveButton } from "./template-save";

export function CreatorBar({
  template,
  signedIn,
  isOwner,
  activityCount,
}: {
  template: TemplateDetailData;
  signedIn: boolean;
  isOwner: boolean;
  activityCount: number;
}) {
  return (
    <section
      aria-label="Creator and template actions"
      className="mt-4 rounded-[20px] border border-border bg-card p-3 shadow-[0_1px_0_rgba(24,37,29,0.03)] sm:p-4"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:gap-5">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-3">
          <Link
            href={`/creators/${template.creatorId}`}
            className="group flex min-w-0 items-center gap-3 rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-muted ring-2 ring-lime/80">
              {template.creatorAvatarUrl ? (
                <Image
                  src={template.creatorAvatarUrl}
                  alt=""
                  fill
                  sizes="44px"
                  className="object-cover"
                />
              ) : (
                <span className="flex size-full items-center justify-center text-xs font-bold text-foreground">
                  {initials(template.creatorName)}
                </span>
              )}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block text-[0.58rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Route by
              </span>
              <span className="mt-0.5 flex items-center gap-1 text-sm font-semibold text-foreground">
                <span className="truncate">{template.creatorName}</span>
                <ArrowUpRight
                  aria-hidden
                  className="size-3.5 shrink-0 text-foreground/45 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
                />
              </span>
            </span>
          </Link>

          <span aria-hidden className="hidden h-8 w-px bg-border sm:block" />

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
            <LikeTemplateButton
              templateId={template.id}
              initialLiked={template.liked}
              initialCount={template.likeCount}
              className="!h-11 !border-border !bg-card !px-3 !text-xs !text-foreground hover:!border-foreground/30"
            />
            <span className="inline-flex items-center gap-1.5">
              <Users aria-hidden className="size-3.5 text-travel-deep" />
              <span className="nums font-medium text-foreground">{template.usageCount}</span>
              qualified uses
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 aria-hidden className="size-3.5 text-travel-deep" />
              {pluralize(template.durationDays, "day")}
            </span>
            <span className="hidden items-center gap-1.5 sm:inline-flex">
              <span aria-hidden className="size-1.5 rounded-full bg-lime" />
              {activityCount} {activityCount === 1 ? "stop" : "stops"}
            </span>
          </div>
        </div>

        <div className="flex w-full items-center gap-2 lg:w-auto lg:shrink-0">
          {isOwner && (
            <Link
              href={`/templates/${template.slug}/edit`}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-foreground/30 hover:bg-muted"
              aria-label="Edit this route"
              title="Edit this route"
            >
              <Pencil aria-hidden className="size-4" />
            </Link>
          )}
          <DetailSaveButton className="shrink-0" />
          <UseTemplateButton
            templateId={template.id}
            signedIn={signedIn}
            className="h-11 flex-1 !rounded-full !bg-primary !text-primary-foreground hover:!bg-primary/90 lg:!w-auto lg:flex-none lg:!px-5"
          />
        </div>
      </div>
    </section>
  );
}
