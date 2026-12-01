import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  Compass,
  FileText,
  MapPinned,
  Plus,
  Route,
} from "lucide-react";
import { TemplateCard } from "@/components/shared/cards";
import { EmptyState } from "@/components/shared/ui";
import { requireProfile } from "@/lib/auth";
import {
  getCreatorTemplates,
  getSavedTemplates,
  getTrips,
} from "@/db/queries";
import { formatDate, formatCurrency, pluralize } from "@/lib/utils";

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
    { value: "trips" as const, label: "My Trips", icon: MapPinned, count: trips.length },
    { value: "saved" as const, label: "Saved Templates", icon: Bookmark, count: saved.length },
    {
      value: "my-templates" as const,
      label: "My Templates",
      icon: FileText,
      count: templates.length,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 pb-20 pt-10 sm:px-8 sm:pt-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-travel-deep">Your travel space</p>
          <h1 className="mt-2 text-[clamp(2.1rem,4vw,3.2rem)] font-bold leading-[1.02] tracking-[-0.05em] text-navy">
            My Trips
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate">
            Personal copies you can edit, routes you saved for later, and
            templates you publish for the community.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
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

      <div className="mt-8 flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((item) => (
          <Link
            key={item.value}
            href={`/my-trips?tab=${item.value}`}
            className={
              tab === item.value
                ? "relative inline-flex h-11 shrink-0 items-center gap-2 px-3 text-sm font-semibold text-navy after:absolute after:inset-x-2 after:bottom-0 after:h-0.5 after:rounded-full after:bg-travel"
                : "inline-flex h-11 shrink-0 items-center gap-2 px-3 text-sm font-medium text-slate transition-colors hover:text-navy"
            }
          >
            <item.icon className="size-4" />
            {item.label}
            <span className="nums rounded bg-mist px-1.5 py-0.5 text-[0.62rem] text-slate">
              {item.count}
            </span>
          </Link>
        ))}
      </div>

      <div className="mt-6">
        {tab === "trips" &&
          (trips.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {trips.map((trip) => (
                <Link
                  key={trip.id}
                  href={`/my-trips/${trip.id}`}
                  className="group flex flex-col rounded-xl border border-line bg-card p-5 transition-shadow hover:shadow-card"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex size-9 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                      <Route className="size-4" />
                    </span>
                    <span className="text-xs text-slate">
                      {formatDate(trip.updatedAt)}
                    </span>
                  </div>
                  <h2 className="mt-4 line-clamp-2 text-base font-semibold leading-5 text-navy group-hover:text-travel-deep">
                    {trip.title}
                  </h2>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate">
                    <CalendarDays className="size-3.5 text-travel-deep" />
                    {trip.startDate ? formatDate(trip.startDate) : "No start date yet"}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate">
                    <Compass className="size-3.5 text-travel-deep" />
                    {pluralize(trip.dayCount, "day")}
                  </p>
                  {trip.sourceTitle && (
                    <p className="mt-4 border-t border-line pt-3 text-[0.7rem] leading-5 text-slate">
                      Copied from{" "}
                      <span className="font-medium text-ink">{trip.sourceTitle}</span>
                      {trip.sourceCreatorName ? ` by ${trip.sourceCreatorName}` : ""}
                    </p>
                  )}
                  <span className="mt-auto flex items-center gap-1 pt-4 text-xs font-semibold text-travel-deep">
                    Open trip
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {saved.map((template) => (
                <TemplateCard key={template.id} template={template} />
              ))}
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
