import type { Metadata } from "next";
import Link from "next/link";
import { MapPinned, Star } from "lucide-react";
import { AdminPageHeader, AdminTable, AdminTd, AdminTh, StatusBadge, AdminPagination, AdminEmpty } from "@/components/admin/admin-ui";
import { AdminFilters } from "@/components/admin/admin-filters";
import { AdminDestinationActions } from "@/components/admin/admin-destination-actions";
import { ProvinceAtlasMap } from "@/components/maps/province-atlas-map";
import { CoverMedia } from "@/components/shared/cover-media";
import { requireSuperAdmin } from "@/lib/permissions";
import { getAdminDestinations } from "@/db/admin-queries";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Destinations",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function formatCount(value: number | null) {
  return value == null ? "—" : value.toLocaleString("en-US");
}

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
  const links = Object.fromEntries(
    rows.filter((row) => row.code).map((row) => [row.slug, `/admin/destinations/${row.id}/edit`]),
  );

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Management"
        title="Destinations"
        description="Cambodia's 25 provinces. The map uses the official boundary file. Population is the 2019 census. Area is a published figure, not measured from the outline."
      />

      <section className="overflow-hidden rounded-xl border border-border bg-card">
        <div className="h-[420px]">
          <ProvinceAtlasMap links={links} className="h-full" />
        </div>
        <p className="border-t border-border px-4 py-2.5 text-[0.68rem] text-muted-foreground">
          Click a province to open its record. Borders and the highlighted shape come from the boundary file.
        </p>
      </section>

      <AdminFilters
        basePath="/admin/destinations"
        searchValue={q}
        searchPlaceholder="Search by name, Khmer, capital, or region"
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
          title="No provinces match"
          description="Try a different name, capital, or status."
        />
      ) : (
        <>
          <AdminTable>
            <thead>
              <tr>
                <AdminTh>Province</AdminTh>
                <AdminTh>Capital</AdminTh>
                <AdminTh>Region</AdminTh>
                <AdminTh className="text-right">Area km²</AdminTh>
                <AdminTh className="text-right">Population</AdminTh>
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
                        <CoverMedia
                          src={destination.code ? `/maps/provinces/${destination.slug}.svg` : destination.coverImageUrl}
                          alt=""
                          sizes="40px"
                        />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold hover:underline">{destination.name}</span>
                        <span className="block truncate text-[0.65rem] text-muted-foreground">
                          {destination.nameKm ?? destination.slug}
                          {destination.code ? ` · ${destination.code}` : ""}
                        </span>
                      </span>
                    </Link>
                  </AdminTd>
                  <AdminTd className="text-xs">{destination.capital ?? "—"}</AdminTd>
                  <AdminTd className="text-xs text-muted-foreground">{destination.region ?? destination.category}</AdminTd>
                  <AdminTd className="nums text-right text-xs">{formatCount(destination.areaKm2)}</AdminTd>
                  <AdminTd className="nums text-right text-xs">
                    {formatCount(destination.population)}
                    {destination.populationYear ? (
                      <span className="mt-0.5 block text-[0.6rem] text-muted-foreground">{destination.populationYear}</span>
                    ) : null}
                  </AdminTd>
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
