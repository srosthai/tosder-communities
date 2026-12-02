import type { Metadata } from "next";
import { AdminPageHeader, AdminTable, AdminTd, AdminTh, AdminPagination, AdminEmpty } from "@/components/admin/admin-ui";
import { AdminFilters } from "@/components/admin/admin-filters";
import { requireSuperAdmin } from "@/lib/permissions";
import { getAdminActivityLogs } from "@/db/admin-queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Activity logs",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminActivityLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireSuperAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const action = typeof params.action === "string" ? params.action : "all";
  const page = Number(params.page) || 1;
  const { rows, actions, pagination } = await getAdminActivityLogs({
    q,
    action: action === "all" ? undefined : action,
    page,
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="System"
        title="Activity logs"
        description="A read-only record of sensitive administrative actions. This interface never edits or deletes audit entries."
      />

      <AdminFilters
        basePath="/admin/activity-logs"
        searchValue={q}
        searchPlaceholder="Search by administrator or description"
        selects={[
          {
            key: "action",
            label: "Action",
            value: action,
            options: [
              { value: "all", label: "All actions" },
              ...actions.map((item) => ({ value: item, label: item })),
            ],
          },
        ]}
      />

      {rows.length === 0 ? (
        <AdminEmpty
          title="No activity yet"
          description="Sensitive actions such as user suspension, role changes, destination updates, template moderation, and settings changes appear here."
        />
      ) : (
        <>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>Time</AdminTh>
                <AdminTh>Administrator</AdminTh>
                <AdminTh>Action</AdminTh>
                <AdminTh>Resource</AdminTh>
                <AdminTh>Description</AdminTh>
                <AdminTh>Details</AdminTh>
              </tr>
            </thead>
            <tbody>
              {rows.map((log) => (
                <tr key={log.id} className="align-top hover:bg-muted/30">
                  <AdminTd className="whitespace-nowrap text-[0.68rem] text-muted-foreground">
                    {formatDate(log.createdAt)}
                  </AdminTd>
                  <AdminTd className="text-xs font-medium">{log.adminName}</AdminTd>
                  <AdminTd>
                    <span className="rounded bg-muted px-1.5 py-1 font-mono text-[0.65rem] text-muted-foreground">
                      {log.action}
                    </span>
                  </AdminTd>
                  <AdminTd className="text-xs text-muted-foreground">
                    {log.resourceType}
                    {log.resourceId ? <span className="block text-[0.6rem]">{log.resourceId.slice(0, 12)}…</span> : null}
                  </AdminTd>
                  <AdminTd className="max-w-[320px] text-xs leading-5">{log.description}</AdminTd>
                  <AdminTd>
                    {log.previousValues || log.updatedValues ? (
                      <details className="text-[0.65rem] text-muted-foreground">
                        <summary className="cursor-pointer font-medium hover:text-foreground">View</summary>
                        <pre className="mt-2 max-h-40 max-w-[280px] overflow-auto rounded bg-muted p-2 text-[0.6rem] leading-4">
                          {JSON.stringify(
                            { previous: log.previousValues, updated: log.updatedValues },
                            null,
                            2,
                          )}
                        </pre>
                      </details>
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <AdminPagination
            pagination={pagination}
            basePath="/admin/activity-logs"
            params={{ q, action }}
          />
        </>
      )}
    </div>
  );
}
