import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Bookmark,
  FileText,
  MapPinned,
  Plus,
} from "lucide-react";
import { TemplateCard, TemplateListRow } from "@/components/shared/cards";
import { EmptyState } from "@/components/shared/ui";
import { TripCard } from "@/features/trips/trip-card";
import { requireProfile } from "@/lib/auth";
import {
  getCreatorTemplates,
  getSavedTemplates,
  getTrips,
} from "@/db/queries";
import { formatCurrency } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Trips",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const tabValues = ["trips", "saved", "my-templates"] as const;
type Tab = (typeof tabValues)[number];

export default async function MyTripsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const profile = await requireProfile();
  const params = await searchParams;
  const tab: Tab = tabValues.includes(params.tab as Tab)
    ? (params.tab as Tab)
    : "trips";

  const [trips, saved, templates] = await Promise.all([
    getTrips(profile.id),
    getSavedTemplates(profile.id),
    getCreatorTemplates(profile.id),
  ]);

  const tabs = [
    { value: "trips" as const, label: "My Trips", short: "Trips", icon: MapPinned, count: trips.length },
    { value: "saved" as const, label: "Saved", short: "Saved", icon: Bookmark, count: saved.length },
    {
      value: "my-templates" as const,
      label: "My Templates",
      short: "Mine",
      icon: FileText,
      count: templates.length,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 pb-20 pt-6 sm:px-8 sm:pt-12">
      <div className="flex items-end justify-between gap-3 sm:items-end">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground sm:text-sm sm:normal-case sm:tracking-normal sm:text-travel-deep">Your next adventure</p>
          <h1 className="mt-1 font-heading text-[1.7rem] font-bold tracking-[-0.04em] text-foreground sm:mt-2 sm:text-[clamp(2.1rem,4vw,3.2rem)] sm:leading-[1.02] sm:tracking-[-0.05em]">
            My trips
          </h1>
          <p className="mt-3 hidden max-w-xl text-sm leading-6 text-slate sm:block">
            Personal copies you can edit, routes you saved for later, and
            templates you publish for the community.
          </p>
        </div>
        <Link href="/templates/create" aria-label="Create template" className="grid size-10 place-items-center rounded-full border border-border bg-card sm:hidden">
          <Plus aria-hidden className="size-4" />
        </Link>
        <div className="hidden flex-wrap gap-2 sm:flex">
          <Link
            href="/dashboard"
            className="inline-flex h-11 items-center rounded-lg border border-line bg-card px-4 text-sm font-medium text-slate transition-colors hover:text-navy"
          >
            Creator dashboard
          </Link>
          <Link
            href="/templates/create"
            className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-orange px-4 text-sm font-semibold text-forest transition-colors hover:bg-[#e27b16]"
          >
            <Plus className="size-4" />
            Create template
          </Link>
        </div>
      </div>

      <nav aria-label="Trip sections" className="no-scrollbar mt-4 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1 sm:mt-8 sm:flex sm:overflow-x-auto sm:rounded-none sm:border-b sm:border-line sm:bg-transparent sm:p-0">
        {tabs.map((item) => (
          <Link
            key={item.value}
            href={`/my-trips?tab=${item.value}`}
            aria-current={tab === item.value ? "page" : undefined}
            className={
              tab === item.value
                ? "relative inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg bg-card px-2 text-[0.72rem] font-semibold text-foreground sm:justify-start sm:gap-2 sm:rounded-none sm:bg-transparent sm:px-3 sm:text-sm sm:text-navy sm:after:absolute sm:after:inset-x-2 sm:after:bottom-0 sm:after:h-0.5 sm:after:rounded-full sm:after:bg-travel"
                : "inline-flex h-11 min-w-0 items-center justify-center gap-1.5 rounded-lg px-2 text-[0.72rem] font-medium text-muted-foreground sm:justify-start sm:gap-2 sm:px-3 sm:text-sm sm:text-slate"
            }
          >
            <item.icon className="hidden size-4 sm:block" />
            <span className="truncate sm:hidden">{item.short}</span>
            <span className="hidden sm:inline">{item.label}</span>
            <span className="nums rounded bg-mist px-1.5 py-0.5 text-[0.62rem] text-slate">
              {item.count}
            </span>
          </Link>
        ))}
      </nav>

      <div className="mt-6">
        {tab === "trips" &&
          (trips.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={{
                    id: trip.id,
                    title: trip.title,
                    updatedAt: trip.updatedAt,
                    startDate: trip.startDate,
                    dayCount: trip.dayCount,
                    sourceTitle: trip.sourceTitle,
                    sourceCreatorName: trip.sourceCreatorName,
                  }}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={<MapPinned className="size-7" />}
              title="No personal trips yet"
              description="Find a template you like, choose Use this template, and it will land here as your own editable copy."
              actionHref="/templates"
              actionLabel="Find a template"
            />
          ))}

        {tab === "saved" &&
          (saved.length > 0 ? (
            <div>
              <div className="divide-y divide-border sm:hidden">
                {saved.map((template) => (
                  <TemplateListRow key={template.id} template={template} />
                ))}
              </div>
              <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
                {saved.map((template) => (
                  <TemplateCard key={template.id} template={template} />
                ))}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<Bookmark className="size-7" />}
              title="No saved templates yet"
              description="Save a route while you are comparing options. It will wait here until you are ready to plan."
              actionHref="/templates"
              actionLabel="Browse templates"
            />
          ))}

        {tab === "my-templates" &&
          (templates.length > 0 ? (
            <div className="overflow-hidden rounded-xl border border-line bg-card">
              <div className="hidden grid-cols-[1fr_7rem_5rem_5rem_5rem_7rem] gap-3 border-b border-line bg-mist px-4 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-slate md:grid">
                <span>Template</span>
                <span>Status</span>
                <span className="text-right">Views</span>
                <span className="text-right">Likes</span>
                <span className="text-right">Uses</span>
                <span className="text-right">Actions</span>
              </div>
              <ul className="divide-y divide-line">
                {templates.map((template) => (
                  <li
                    key={template.id}
                    className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_7rem_5rem_5rem_5rem_7rem] md:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-mist">
                        <Image
                          src={template.coverImageUrl}
                          unoptimized={template.coverImageUrl.startsWith("/api/media/")}
                          alt=""
                          fill
                          sizes="56px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <Link
                          href={`/templates/${template.slug}/edit`}
                          className="line-clamp-2 text-sm font-semibold text-navy hover:text-travel-deep"
                        >
                          {template.title}
                        </Link>
                        <p className="mt-0.5 text-xs text-slate">
                          {template.province} · {formatCurrency(template.estimatedBudget)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={
                        template.status === "published"
                          ? "w-fit rounded-md border border-success/25 bg-success/15 px-2 py-1 text-[0.65rem] font-semibold text-success"
                          : "w-fit rounded-md bg-mist px-2 py-1 text-[0.65rem] font-semibold text-slate"
                      }
                    >
                      {template.status === "published" ? "Published" : "Draft"}
                    </span>
                    <span className="hidden text-right text-xs text-slate md:block">
                      {template.viewCount}
                    </span>
                    <span className="hidden text-right text-xs text-slate md:block">
                      {template.likeCount}
                    </span>
                    <span className="hidden text-right text-xs text-slate md:block">
                      {template.usageCount}
                    </span>
                    <div className="flex items-center gap-2 md:justify-end">
                      <Link
                        href={`/templates/${template.slug}/edit`}
                        className="text-xs font-semibold text-travel-deep hover:text-travel-deep"
                      >
                        Edit
                      </Link>
                      {template.status === "published" && (
                        <Link
                          href={`/templates/${template.slug}`}
                          className="text-xs font-medium text-slate hover:text-navy"
                        >
                          View
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <EmptyState
              icon={<FileText className="size-7" />}
              title="No templates yet"
              description="Turn a route you know into a reusable plan. You can keep it as a private draft while you work."
              actionHref="/templates/create"
              actionLabel="Create a template"
            />
          ))}
      </div>
    </div>
  );
}
