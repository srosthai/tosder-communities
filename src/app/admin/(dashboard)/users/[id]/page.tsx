import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { AdminPageHeader, AdminStatsCard, AdminTable, AdminTd, AdminTh, StatusBadge } from "@/components/admin/admin-ui";
import { AdminUserActions } from "@/components/admin/admin-user-actions";
import { requireSuperAdmin } from "@/lib/permissions";
import { getAdminUserDetail } from "@/db/admin-queries";
import { formatDate, pluralize } from "@/lib/utils";

export const metadata: Metadata = {
  title: "User detail",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireSuperAdmin();
  const { id } = await params;
  const detail = await getAdminUserDetail(id);
  if (!detail) notFound();

  const { profile, templates } = detail;

  return (
    <div className="space-y-5">
      <Link href="/admin/users" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-3.5" />
        Back to users
      </Link>
      <AdminPageHeader
        eyebrow="User detail"
        title={profile.displayName}
        description={profile.email ?? "No email synced from Clerk"}
        actions={
          <>
            {profile.role === "member" && (
              <Link
                href={`/creators/${profile.id}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium hover:bg-muted"
              >
                Public profile
                <ExternalLink className="size-3" />
              </Link>
            )}
            <AdminUserActions
              userId={profile.id}
              name={profile.displayName}
              role={profile.role}
              status={profile.status}
              isSelf={profile.id === admin.id}
            />
          </>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <AdminStatsCard label="Role" value={profile.role === "super_admin" ? "SuperAdmin" : "Member"} />
        <AdminStatsCard label="Status" value={profile.status} accent={profile.status === "active"} />
        <AdminStatsCard label="Templates" value={templates.length} />
        <AdminStatsCard label="Views" value={detail.totalViews} />
        <AdminStatsCard label="Likes" value={detail.totalLikes} />
        <AdminStatsCard label="Qualified uses" value={detail.totalUses} />
      </div>

      {profile.status === "suspended" && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-xs text-destructive">
          <p className="font-semibold">Account suspended</p>
          <p className="mt-1">{profile.suspensionReason ?? "No reason was provided."}</p>
          <p className="mt-1 text-destructive/75">Suspended at {formatDate(profile.suspendedAt)}.</p>
        </div>
      )}

      <div className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
        <div>
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Profile</p>
          <p className="mt-2 text-sm font-medium">{profile.displayName}</p>
          <p className="text-xs text-muted-foreground">{profile.email ?? "No email"}</p>
          <p className="mt-2 text-xs leading-6 text-muted-foreground">{profile.bio || "No bio yet."}</p>
        </div>
        <div>
          <p className="text-[0.65rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">Account</p>
          <dl className="mt-2 grid grid-cols-2 gap-y-2 text-xs">
            <dt className="text-muted-foreground">Joined</dt>
            <dd className="text-right">{formatDate(profile.createdAt)}</dd>
            <dt className="text-muted-foreground">Personal trips</dt>
            <dd className="nums text-right">{detail.trips}</dd>
            <dt className="text-muted-foreground">Account status</dt>
            <dd className="text-right"><StatusBadge value={profile.status} /></dd>
          </dl>
        </div>
      </div>

      <div>
        <div className="mb-2 flex items-end justify-between">
          <div>
            <h2 className="text-sm font-semibold">Templates</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {pluralize(templates.length, "route")} created by this user.
            </p>
          </div>
        </div>
        {templates.length > 0 ? (
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>Template</AdminTh>
                <AdminTh>Status</AdminTh>
                <AdminTh className="text-right">Views</AdminTh>
                <AdminTh className="text-right">Likes</AdminTh>
                <AdminTh className="text-right">Uses</AdminTh>
                <AdminTh />
              </tr>
            </thead>
            <tbody>
              {templates.map((template) => (
                <tr key={template.id}>
                  <AdminTd>
                    <div className="flex items-center gap-2.5">
                      <div className="relative size-9 shrink-0 overflow-hidden rounded-md bg-muted">
                        {template.coverImageUrl && <Image src={template.coverImageUrl} unoptimized={template.coverImageUrl.startsWith("/api/media/")} alt="" fill sizes="36px" className="object-cover" />}
                      </div>
                      <div>
                        <p className="text-xs font-semibold">{template.title}</p>
                        <p className="text-[0.65rem] text-muted-foreground">{template.province} · {template.durationDays} days</p>
                      </div>
                    </div>
                  </AdminTd>
                  <AdminTd><StatusBadge value={template.status} /></AdminTd>
                  <AdminTd className="nums text-right text-xs">{template.views}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{template.likes}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{template.uses}</AdminTd>
                  <AdminTd className="text-right">
                    {template.status === "published" && (
                      <Link href={`/templates/${template.slug}`} className="text-xs font-medium text-muted-foreground hover:text-foreground">
                        View
                      </Link>
                    )}
                  </AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
        ) : (
          <p className="rounded-xl border border-dashed border-border bg-muted/20 px-4 py-8 text-center text-xs text-muted-foreground">
            This user has not created a template.
          </p>
        )}
      </div>
    </div>
  );
}
