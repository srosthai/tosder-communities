import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Bookmark,
  Eye,
  FileText,
  Heart,
  Plus,
  Trophy,
  Users,
} from "lucide-react";
import { EmptyState } from "@/components/shared/ui";
import { requireProfile } from "@/lib/auth";
import { getDashboardStats } from "@/db/queries";
import { formatCurrency, formatDate, pluralize } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Creator dashboard",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const profile = await requireProfile();
  const stats = await getDashboardStats(profile.id);

  const cards = [
    { label: "Published templates", value: stats.publishedCount, icon: FileText },
    { label: "Total views", value: stats.views, icon: Eye },
    { label: "Total likes", value: stats.likes, icon: Heart },
    { label: "Total saves", value: stats.saves, icon: Bookmark },
    { label: "Qualified uses", value: stats.uses, icon: Users },
    {
      label: "This month",
      value: stats.rank ? `#${stats.rank}` : "Unranked",
      icon: Trophy,
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 pb-20 pt-6 sm:px-8 sm:pt-12">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-travel-deep">Creator dashboard</p>
          <h1 className="mt-2 text-[clamp(2.1rem,4vw,3.2rem)] font-bold leading-[1.02] tracking-[-0.05em] text-navy">
            Your routes, at a glance.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate">
            Real activity from your published templates. Views are informational;
            qualified uses decide the monthly rank.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/my-trips?tab=my-templates"
            className="inline-flex h-11 items-center rounded-lg border border-line bg-card px-4 text-sm font-medium text-slate hover:text-navy"
          >
            Manage templates
          </Link>
          <Link
            href="/templates/create"
            className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-orange px-4 text-sm font-semibold text-forest hover:bg-[#e27b16]"
          >
            <Plus className="size-4" />
            Create
          </Link>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {cards.map((card) => (
          <div key={card.label} className="rounded-xl border border-line bg-card p-4">
            <span className="flex size-8 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <card.icon className="size-4" />
            </span>
            <p className="nums mt-4 text-xl font-bold tracking-[-0.03em] text-navy">
              {card.value}
            </p>
            <p className="mt-0.5 text-xs text-slate">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-[-0.03em] text-navy">
            Template performance
          </h2>
          <p className="mt-1 text-sm text-slate">
            {stats.templates.length === 0
              ? "No templates yet."
              : `${stats.templates.length} total, ${stats.draftCount} in draft.`}
          </p>
        </div>
        <Link
          href="/my-trips?tab=my-templates"
          className="text-sm font-semibold text-travel-deep hover:text-travel-deep"
        >
          Edit list
        </Link>
      </div>

      {stats.templates.length > 0 ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-line bg-card">
          <div className="hidden grid-cols-[1fr_7rem_5rem_5rem_5rem_5rem_7rem] gap-3 border-b border-line bg-mist px-4 py-3 text-[0.68rem] font-semibold uppercase tracking-[0.08em] text-slate md:grid">
            <span>Template</span>
            <span>Status</span>
            <span className="text-right">Views</span>
            <span className="text-right">Likes</span>
            <span className="text-right">Saves</span>
            <span className="text-right">Uses</span>
            <span className="text-right">Actions</span>
          </div>
          <ul className="divide-y divide-line">
            {stats.templates.map((template) => (
              <li
                key={template.id}
                className="grid gap-3 px-4 py-4 md:grid-cols-[1fr_7rem_5rem_5rem_5rem_5rem_7rem] md:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-mist">
                    <Image
                      src={template.coverImageUrl}
                      unoptimized={template.coverImageUrl.startsWith("/api/media/")}
                      alt=""
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="line-clamp-1 text-sm font-semibold text-navy">
                      {template.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate">
                      {template.province} · {formatCurrency(template.estimatedBudget)} ·{" "}
                      {pluralize(template.durationDays, "day")}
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
                  {template.saveCount}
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
                      className="text-xs text-slate hover:text-navy"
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
        <div className="mt-4">
          <EmptyState
            icon={<FileText className="size-7" />}
            title="Your dashboard is waiting for a first route"
            description="Publish a travel template and its views, likes, saves, and qualified uses will appear here."
            actionHref="/templates/create"
            actionLabel="Create your first template"
          />
        </div>
      )}

      <p className="mt-5 text-xs leading-5 text-slate">
        Current profile: {profile.displayName}. Account created{" "}
        {formatDate(profile.createdAt)}. Seeded engagement belongs to demo
        creators and is labeled as demonstration data on the leaderboard.
      </p>
    </div>
  );
}
