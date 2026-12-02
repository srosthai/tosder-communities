import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { AdminPageHeader, AdminTable, AdminTd, AdminTh, StatusBadge, AdminPagination, AdminEmpty } from "@/components/admin/admin-ui";
import { AdminFilters } from "@/components/admin/admin-filters";
import { AdminUserActions } from "@/components/admin/admin-user-actions";
import { requireSuperAdmin } from "@/lib/permissions";
import { getAdminUsers } from "@/db/admin-queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Users",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const admin = await requireSuperAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const role = typeof params.role === "string" ? params.role : "all";
  const status = typeof params.status === "string" ? params.status : "all";
  const page = Number(params.page) || 1;
  const { rows, pagination } = await getAdminUsers({ q, role, status, page });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Management"
        title="Users"
        description="Search registered members, review account health, and manage roles. Clerk owns authentication; this database owns permission state."
      />

      <AdminFilters
        basePath="/admin/users"
        searchValue={q}
        searchPlaceholder="Search by name or email"
        selects={[
          {
            key: "role",
            label: "Role",
            value: role,
            options: [
              { value: "all", label: "All roles" },
              { value: "member", label: "Member" },
              { value: "super_admin", label: "SuperAdmin" },
            ],
          },
          {
            key: "status",
            label: "Status",
            value: status,
            options: [
              { value: "all", label: "All statuses" },
              { value: "active", label: "Active" },
              { value: "suspended", label: "Suspended" },
            ],
          },
        ]}
      />

      {rows.length === 0 ? (
        <AdminEmpty
          title="No users match"
          description="Try a different search, role, or status filter."
        />
      ) : (
        <>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>User</AdminTh>
                <AdminTh>Role</AdminTh>
                <AdminTh>Status</AdminTh>
                <AdminTh className="text-right">Routes</AdminTh>
                <AdminTh className="text-right">Trips</AdminTh>
                <AdminTh>Joined</AdminTh>
                <AdminTh className="text-right">Actions</AdminTh>
              </tr>
            </thead>
            <tbody>
              {rows.map((user) => (
                <tr key={user.id} className="hover:bg-muted/30">
                  <AdminTd>
                    <div className="flex items-center gap-2.5">
                      <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-muted">
                        {user.avatarUrl ? (
                          <Image src={user.avatarUrl} alt="" fill sizes="32px" className="object-cover" />
                        ) : (
                          <span className="flex size-full items-center justify-center">
                            <UserRound className="size-4 text-muted-foreground" />
                          </span>
                        )}
                      </span>
                      <div className="min-w-0">
                        <Link href={`/admin/users/${user.id}`} className="block truncate text-xs font-semibold hover:underline">
                          {user.displayName}
                          {user.id === admin.id ? <span className="ml-1.5 text-[0.6rem] font-normal text-muted-foreground">(you)</span> : null}
                        </Link>
                        <p className="truncate text-[0.68rem] text-muted-foreground">{user.email ?? "No email synced"}</p>
                      </div>
                    </div>
                  </AdminTd>
                  <AdminTd><StatusBadge value={user.role} /></AdminTd>
                  <AdminTd><StatusBadge value={user.status} /></AdminTd>
                  <AdminTd className="nums text-right text-xs">{user.publishedTemplates}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{user.tripCount}</AdminTd>
                  <AdminTd className="text-xs text-muted-foreground">{formatDate(user.createdAt)}</AdminTd>
                  <AdminTd className="text-right">
                    <AdminUserActions
                      userId={user.id}
                      name={user.displayName}
                      role={user.role}
                      status={user.status}
                      isSelf={user.id === admin.id}
                    />
                  </AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <AdminPagination
            pagination={pagination}
            basePath="/admin/users"
            params={{ q, role, status }}
          />
        </>
      )}
    </div>
  );
}
