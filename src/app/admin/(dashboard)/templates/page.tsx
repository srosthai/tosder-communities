import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Route } from "lucide-react";
import { AdminPageHeader, AdminTable, AdminTd, AdminTh, StatusBadge, AdminPagination, AdminEmpty } from "@/components/admin/admin-ui";
import { AdminFilters } from "@/components/admin/admin-filters";
import { AdminTemplateActions } from "@/components/admin/admin-template-actions";
import { requireSuperAdmin } from "@/lib/permissions";
import { getAdminTemplates } from "@/db/admin-queries";
import { TRAVEL_CATEGORIES } from "@/lib/types";
import { formatDate, pluralize } from "@/lib/utils";
import { OFFICIAL_CREATOR_ID } from "@/lib/official-creator";

export const metadata: Metadata = {
  title: "Travel templates",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminTemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireSuperAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "all";
  const province = typeof params.province === "string" ? params.province : "";
  const category = typeof params.category === "string" ? params.category : "";
  const page = Number(params.page) || 1;
  const { rows, provinces, pagination } = await getAdminTemplates({
    q,
    status,
    province,
    category,
    page,
  });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Community moderation"
        title="Travel templates"
        description="Monitor every community route. Unpublishing hides a route from public discovery; creator-owned itineraries and personal copies are never silently rewritten."
        actions={<Link href="/admin/templates/create" className="inline-flex h-11 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground">Create template</Link>}
      />

      <AdminFilters
        basePath="/admin/templates"
        searchValue={q}
        searchPlaceholder="Search by route title or creator"
        selects={[
          {
            key: "status",
            label: "Publication status",
            value: status,
            options: [
              { value: "all", label: "All statuses" },
              { value: "published", label: "Published" },
              { value: "draft", label: "Unpublished" },
            ],
          },
          {
            key: "province",
            label: "Province",
            value: province,
            options: [
              { value: "all", label: "All provinces" },
              ...provinces.map((item) => ({ value: item, label: item })),
            ],
          },
          {
            key: "category",
            label: "Category",
            value: category,
            options: [
              { value: "all", label: "All categories" },
              ...TRAVEL_CATEGORIES.map((item) => ({ value: item, label: item })),
            ],
          },
        ]}
      />

      {rows.length === 0 ? (
        <AdminEmpty
          icon={<Route className="size-6" />}
          title="No templates match"
          description="Try another search, status, province, or category."
        />
      ) : (
        <>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>Route</AdminTh>
                <AdminTh>Creator</AdminTh>
                <AdminTh>Province</AdminTh>
                <AdminTh className="text-right">Duration</AdminTh>
                <AdminTh className="text-right">Views</AdminTh>
                <AdminTh className="text-right">Likes</AdminTh>
                <AdminTh className="text-right">Uses</AdminTh>
                <AdminTh>Status</AdminTh>
                <AdminTh>Updated</AdminTh>
                <AdminTh className="text-right">Actions</AdminTh>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ template, creator, views, likes, uses }) => (
                <tr key={template.id} className="hover:bg-muted/30">
                  <AdminTd>
                    <div className="flex items-center gap-2.5">
                      <div className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                        {template.coverImageUrl && <Image src={template.coverImageUrl} unoptimized={template.coverImageUrl.startsWith("/api/media/")} alt="" fill sizes="40px" className="object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-[240px] truncate text-xs font-semibold">{template.title}</p>
                        <p className="mt-0.5 text-[0.65rem] text-muted-foreground">
                          {template.category} · {template.durationDays} days
                        </p>
                      </div>
                    </div>
                  </AdminTd>
                  <AdminTd>
                    <Link href={creator.id === OFFICIAL_CREATOR_ID ? `/creators/${creator.id}` : `/admin/users/${creator.id}`} className="text-xs font-medium hover:underline">
                      {creator.name}
                    </Link>
                  </AdminTd>
                  <AdminTd className="text-xs text-muted-foreground">{template.province}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{pluralize(template.durationDays, "day")}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{views}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{likes}</AdminTd>
                  <AdminTd className="nums text-right text-xs font-semibold">{uses}</AdminTd>
                  <AdminTd><StatusBadge value={template.status} /></AdminTd>
                  <AdminTd className="text-xs text-muted-foreground">{formatDate(template.updatedAt)}</AdminTd>
                  <AdminTd className="text-right">
                    <AdminTemplateActions id={template.id} title={template.title} slug={template.slug} status={template.status} official={creator.id === OFFICIAL_CREATOR_ID} />
                  </AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <AdminPagination
            pagination={pagination}
            basePath="/admin/templates"
            params={{ q, status, province, category }}
          />
        </>
      )}
    </div>
  );
}
