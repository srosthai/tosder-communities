import { NextResponse } from "next/server";
import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { destinations, profiles, templates } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q")?.trim() ?? "";

  if (query.length < 1) {
    return NextResponse.json({
      destinations: [],
      templates: [],
      creators: [],
    });
  }

  const term = `%${query}%`;

  try {
    const [destinationRows, templateRows, creatorRows] = await Promise.all([
      db
        .select({
          id: destinations.id,
          name: destinations.name,
          slug: destinations.slug,
          province: destinations.province,
          category: destinations.category,
          coverImageUrl: destinations.coverImageUrl,
        })
        .from(destinations)
        .where(
          and(
            eq(destinations.status, "published"),
            or(
              ilike(destinations.name, term),
              ilike(destinations.province, term),
              sql`${destinations.category}::text ilike ${term}`,
            ),
          ),
        )
        .orderBy(desc(destinations.isFeatured), destinations.name)
        .limit(5),

      db
        .select({
          id: templates.id,
          title: templates.title,
          slug: templates.slug,
          province: templates.province,
          category: templates.category,
          durationDays: templates.durationDays,
          coverImageUrl: templates.coverImageUrl,
          creatorName: profiles.displayName,
        })
        .from(templates)
        .innerJoin(profiles, eq(profiles.id, templates.creatorId))
        .where(
          and(
            eq(templates.status, "published"),
            or(
              ilike(templates.title, term),
              ilike(templates.province, term),
              sql`${templates.category}::text ilike ${term}`,
              ilike(profiles.displayName, term),
            ),
          ),
        )
        .orderBy(desc(templates.updatedAt), templates.title)
        .limit(5),

      db
        .select({
          id: profiles.id,
          displayName: profiles.displayName,
          avatarUrl: profiles.avatarUrl,
          bio: profiles.bio,
          templateCount: count(templates.id),
        })
        .from(profiles)
        .innerJoin(
          templates,
          and(
            eq(templates.creatorId, profiles.id),
            eq(templates.status, "published"),
          ),
        )
        .where(
          or(
            ilike(profiles.displayName, term),
            ilike(profiles.bio, term),
          ),
        )
        .groupBy(
          profiles.id,
          profiles.displayName,
          profiles.avatarUrl,
          profiles.bio,
        )
        .orderBy(desc(count(templates.id)))
        .limit(5),
    ]);

    return NextResponse.json({
      destinations: destinationRows,
      templates: templateRows,
      creators: creatorRows.map((creator) => ({
        ...creator,
        templateCount: Number(creator.templateCount),
      })),
    });
  } catch (error) {
    console.error("Global search failed", error);
    return NextResponse.json(
      { error: "Search is unavailable right now." },
      { status: 500 },
    );
  }
}
