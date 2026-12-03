import { eq, isNull, sql } from "drizzle-orm";
import { db, pool } from "../src/db/index";
import { destinations, templateActivities } from "../src/db/schema";
import { CAMBODIA_PROVINCES } from "../src/data/cambodia-provinces";

async function main() {
  for (const province of CAMBODIA_PROVINCES) {
    await db
      .insert(destinations)
      .values({
        name: province.name,
        slug: province.slug,
        province: province.name,
        description: province.description,
        category: province.category,
        coverImageUrl: province.coverImageUrl,
        latitude: province.latitude,
        longitude: province.longitude,
        status: "published",
        isFeatured: province.featured,
        address: province.capital,
        travelTips: province.travelTips,
        code: province.code,
        nameKm: province.nameKm,
        capital: province.capital,
        region: province.region,
        areaKm2: province.areaKm2,
        population: province.population,
        populationYear: province.populationYear,
        borders: province.borders,
      })
      .onConflictDoUpdate({
        target: destinations.slug,
        set: {
          name: province.name,
          province: province.name,
          description: province.description,
          category: province.category,
          coverImageUrl: province.coverImageUrl,
          latitude: province.latitude,
          longitude: province.longitude,
          status: "published",
          isFeatured: province.featured,
          address: province.capital,
          travelTips: province.travelTips,
          code: province.code,
          nameKm: province.nameKm,
          capital: province.capital,
          region: province.region,
          areaKm2: province.areaKm2,
          population: province.population,
          populationYear: province.populationYear,
          borders: province.borders,
          updatedAt: new Date(),
        },
      });
  }

  const provinceRows = await db
    .select({
      id: destinations.id,
      name: destinations.name,
    })
    .from(destinations)
    .where(sql`${destinations.code} is not null`);
  const provinceIdByName = new Map(provinceRows.map((row) => [row.name, row.id]));

  const oldRows = await db
    .select({
      id: destinations.id,
      name: destinations.name,
      province: destinations.province,
    })
    .from(destinations)
    .where(isNull(destinations.code));

  let remapped = 0;
  for (const old of oldRows) {
    const nextId = provinceIdByName.get(old.province);
    if (nextId) {
      const updated = await db
        .update(templateActivities)
        .set({ destinationId: nextId })
        .where(eq(templateActivities.destinationId, old.id))
        .returning({ id: templateActivities.id });
      remapped += updated.length;
    } else {
      await db
        .update(templateActivities)
        .set({ destinationId: null })
        .where(eq(templateActivities.destinationId, old.id));
    }
    await db.delete(destinations).where(eq(destinations.id, old.id));
  }

  const remaining = await db
    .select({ value: sql<number>`count(*)::int` })
    .from(destinations);
  console.log(
    JSON.stringify(
      {
        provinces: provinceRows.length,
        removedPlaces: oldRows.length,
        remappedActivities: remapped,
        destinationRows: remaining[0]?.value ?? 0,
      },
      null,
      2,
    ),
  );
  await pool.end();
}

main().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  await pool.end();
  process.exit(1);
});
