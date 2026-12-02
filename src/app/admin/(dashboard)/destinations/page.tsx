import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MapPinned, Plus, Star } from "lucide-react";
import { AdminPageHeader, AdminTable, AdminTd, AdminTh, StatusBadge, AdminPagination, AdminEmpty } from "@/components/admin/admin-ui";
import { AdminFilters } from "@/components/admin/admin-filters";
import { AdminDestinationActions } from "@/components/admin/admin-destination-actions";
import { requireSuperAdmin } from "@/lib/permissions";
import { getAdminDestinations } from "@/db/admin-queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Destinations",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminDestinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await requireSuperAdmin();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const status = typeof params.status === "string" ? params.status : "all";
  const page = Number(params.page) || 1;
  const { rows, pagination } = await getAdminDestinations({ q, status, page });

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Management"
        title="Destinations"
        description="The public atlas is built from these records. Publish only places that are ready for travelers."
        actions={
          <Link
            href="/admin/destinations/create"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            <Plus className="size-3.5" />
            Add destination
          </Link>
        }
      />

      <AdminFilters
        basePath="/admin/destinations"
        searchValue={q}
        searchPlaceholder="Search by name, province, or category"
        selects={[
          {
            key: "status",
            label: "Publication status",
            value: status,
            options: [
              { value: "all", label: "All statuses" },
              { value: "published", label: "Published" },
              { value: "draft", label: "Draft" },
              { value: "archived", label: "Archived" },
            ],
          },
        ]}
      />

      {rows.length === 0 ? (
        <AdminEmpty
          icon={<MapPinned className="size-6" />}
          title="No destinations match"
          description="Try a different search or status, or create a new destination."
        />
      ) : (
        <>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>Destination</AdminTh>
                <AdminTh>Province</AdminTh>
                <AdminTh>Category</AdminTh>
                <AdminTh className="text-right">Routes</AdminTh>
                <AdminTh>Status</AdminTh>
                <AdminTh>Featured</AdminTh>
                <AdminTh>Updated</AdminTh>
                <AdminTh className="text-right">Actions</AdminTh>
              </tr>
            </thead>
            <tbody>
              {rows.map((destination) => (
                <tr key={destination.id} className="hover:bg-muted/30">
                  <AdminTd>
                    <Link href={`/admin/destinations/${destination.id}/edit`} className="flex items-center gap-2.5">
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-md bg-muted">
                        <Image src={destination.coverImageUrl} alt="" fill sizes="40px" className="object-cover" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold hover:underline">{destination.name}</span>
                        <span className="block truncate text-[0.65rem] text-muted-foreground">/{destination.slug}</span>
                      </span>
                    </Link>
                  </AdminTd>
                  <AdminTd className="text-xs text-muted-foreground">{destination.province}</AdminTd>
                  <AdminTd className="text-xs">{destination.category}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{destination.templateCount}</AdminTd>
                  <AdminTd><StatusBadge value={destination.status} /></AdminTd>
                  <AdminTd>{destination.isFeatured ? <Star className="size-4 fill-current text-primary" /> : <span className="text-xs text-muted-foreground">—</span>}</AdminTd>
                  <AdminTd className="text-xs text-muted-foreground">{formatDate(destination.updatedAt)}</AdminTd>
                  <AdminTd className="text-right">
                    <AdminDestinationActions id={destination.id} name={destination.name} slug={destination.slug} status={destination.status} />
                  </AdminTd>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <AdminPagination pagination={pagination} basePath="/admin/destinations" params={{ q, status }} />
        </>
      )}
    </div>
  );
}
