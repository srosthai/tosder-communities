import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  MapPinned,
  Plus,
  Route,
  Users,
} from "lucide-react";
import { AdminPageHeader, AdminStatsCard, AdminTable, AdminTd, AdminTh, StatusBadge } from "@/components/admin/admin-ui";
import { TelegramTestButton } from "@/components/admin/telegram-test-button";
import { telegramConfigStatus } from "@/lib/telegram";
import { requireSuperAdmin } from "@/lib/permissions";
import { getAdminOverview } from "@/db/admin-queries";
import { formatCurrency, formatDate, pluralize } from "@/lib/utils";

export const metadata: Metadata = {
  title: "SuperAdmin overview",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await requireSuperAdmin();
  const overview = await getAdminOverview();
  const telegram = telegramConfigStatus();

  return (
    <div className="space-y-7">
      <AdminPageHeader
        eyebrow="SuperAdmin"
        title={`Good to see you, ${admin.displayName.split(" ")[0]}.`}
        description="A live view of the platform. Every number and list on this page comes from the Neon database."
        actions={
          <>
            <TelegramTestButton configured={telegram.hasToken && telegram.hasChatId} />
            <Link
              href="/admin/destinations/create"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground transition-opacity hover:opacity-90"
            >
              <Plus className="size-3.5" />
              Add destination
            </Link>
            <Link
              href="/admin/users"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-xs font-medium transition-colors hover:bg-muted"
            >
              Manage users
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 xl:grid-cols-5">
        <AdminStatsCard label="Users" value={overview.users.total} hint={`${overview.users.active} active`} />
        <AdminStatsCard label="Suspended" value={overview.users.suspended} hint="Accounts blocked from mutations" />
        <AdminStatsCard label="Destinations" value={overview.destinations.total} hint={`${overview.destinations.published} published`} />
        <AdminStatsCard label="Published routes" value={overview.templates.published} hint={`${overview.templates.drafts} drafts`} />
        <AdminStatsCard label="SuperAdmins" value={overview.users.superAdmins} hint="Active staff access" accent />
        <AdminStatsCard label="Personal trips" value={overview.trips} hint="Copied itineraries" />
        <AdminStatsCard label="Template likes" value={overview.likes} hint="All time" />
        <AdminStatsCard label="Qualified uses" value={overview.uses} hint="Valid ranking events" />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
            <div>
              <h2 className="text-sm font-semibold">Recent users</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Newest profiles in the database.</p>
            </div>
            <Link href="/admin/users" className="text-xs font-semibold text-muted-foreground hover:text-foreground">
              View all
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {overview.recentUsers.map((user) => (
              <li key={user.id} className="flex items-center gap-3 px-4 py-3">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-[0.65rem] font-semibold">
                  {user.displayName.slice(0, 1)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{user.displayName}</p>
                  <p className="truncate text-[0.68rem] text-muted-foreground">{user.email ?? "No email synced"}</p>
                </div>
                <StatusBadge value={user.status} />
                <span className="hidden text-[0.68rem] text-muted-foreground sm:block">
                  {formatDate(user.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-border bg-card">
          <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
            <div>
              <h2 className="text-sm font-semibold">Recently published</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Community routes now live on the public atlas.</p>
            </div>
            <Link href="/admin/templates" className="text-xs font-semibold text-muted-foreground hover:text-foreground">
              Moderate
            </Link>
          </div>
          <div className="divide-y divide-border">
            {overview.recentTemplates.map((template) => (
              <div key={template.id} className="flex items-center gap-3 px-4 py-3">
                <div className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-muted">
                  {template.coverImageUrl && <Image src={template.coverImageUrl} unoptimized={template.coverImageUrl.startsWith("/api/media/")} alt="" fill sizes="40px" className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{template.title}</p>
                  <p className="truncate text-[0.68rem] text-muted-foreground">
                    {template.province} · by {template.creatorName}
                  </p>
                </div>
                <span className="nums flex items-center gap-1 text-[0.68rem] text-muted-foreground">
                  <Eye className="size-3" /> {template.viewCount}
                </span>
                <Link href={`/templates/${template.slug}`} className="text-muted-foreground hover:text-foreground" aria-label={`View ${template.title}`}>
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="min-w-0">
          <div className="mb-3 flex items-end justify-between">
            <div>
              <h2 className="text-sm font-semibold">Most-used templates</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">Ranked by valid personal-trip copies.</p>
            </div>
          </div>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>Template</AdminTh>
                <AdminTh>Province</AdminTh>
                <AdminTh className="text-right">Likes</AdminTh>
                <AdminTh className="text-right">Uses</AdminTh>
                <AdminTh className="text-right">Budget</AdminTh>
              </tr>
            </thead>
            <tbody>
              {overview.mostUsed.map((template) => (
                <tr key={template.id}>
                  <AdminTd>
                    <Link href={`/templates/${template.slug}`} className="font-medium hover:underline">
                      {template.title}
                    </Link>
                    <p className="mt-0.5 text-[0.65rem] text-muted-foreground">by {template.creatorName}</p>
                  </AdminTd>
                  <AdminTd className="text-xs text-muted-foreground">{template.province}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{template.likeCount}</AdminTd>
                  <AdminTd className="nums text-right text-xs font-semibold">{template.usageCount}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{formatCurrency(template.estimatedBudget)}</AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        </section>

        <section className="rounded-xl border border-border bg-card">
          <div className="border-b border-border px-4 py-3.5">
            <h2 className="text-sm font-semibold">Top creators · this month</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Qualified uses, then likes, then creator ID.</p>
          </div>
          <ul className="divide-y divide-border">
            {overview.topCreators.map((creator) => (
              <li key={creator.profile.id} className="flex items-center gap-3 px-4 py-3">
                <span className="nums flex size-6 items-center justify-center rounded-md bg-primary/20 text-[0.65rem] font-bold">
                  {creator.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">{creator.profile.displayName}</p>
                  <p className="text-[0.68rem] text-muted-foreground">
                    {pluralize(creator.publishedTemplates, "template")} · {creator.likes} likes
                  </p>
                </div>
                <span className="nums text-xs font-bold">{creator.uses}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="rounded-xl border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border px-4 py-3.5">
          <div>
            <h2 className="text-sm font-semibold">Recent admin activity</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Audit trail for sensitive changes.</p>
          </div>
          <Link href="/admin/activity-logs" className="text-xs font-semibold text-muted-foreground hover:text-foreground">
            Full log
          </Link>
        </div>
        {overview.recentActivity.length > 0 ? (
          <ul className="divide-y divide-border">
            {overview.recentActivity.map((log) => (
              <li key={log.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-xs">
                <span className="font-semibold">{log.adminName}</span>
                <span className="text-muted-foreground">{log.description}</span>
                <span className="ml-auto text-[0.65rem] text-muted-foreground">{formatDate(log.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-6 text-xs text-muted-foreground">No administrative actions recorded yet.</p>
        )}
      </section>

      <div className="grid gap-2.5 sm:grid-cols-3">
        {[
          { href: "/admin/users", label: "Manage users", copy: "Roles, suspension, and account health", icon: Users },
          { href: "/admin/destinations", label: "Manage destinations", copy: "Publish and edit the public atlas", icon: MapPinned },
          { href: "/admin/templates", label: "Moderate templates", copy: "Unpublish and restore community routes", icon: Route },
        ].map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 transition-colors hover:bg-muted/40"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary/20 text-primary-foreground">
              <action.icon className="size-4" />
            </span>
            <span>
              <span className="block text-xs font-semibold group-hover:underline">{action.label}</span>
              <span className="mt-1 block text-[0.68rem] leading-5 text-muted-foreground">{action.copy}</span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
