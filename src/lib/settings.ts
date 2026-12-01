import "server-only";
import { db } from "@/db";
import { siteSettings } from "@/db/schema";

export type SiteSettings = {
  siteName: string;
  tagline: string;
  description: string;
  contactEmail: string;
  contactPhone: string;
  defaultLanguage: string;
  defaultCurrency: string;
  defaultTimezone: string;
  publishingEnabled: boolean;
  reportingEnabled: boolean;
  rankingsEnabled: boolean;
  maintenanceMode: boolean;
};

export const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "TosDer",
  tagline: "Discover Cambodia. Travel Together.",
  description:
    "Discover Cambodia through travel plans created by real travelers. Explore, customize, and make every journey your own.",
  contactEmail: "hello@tosder.app",
  contactPhone: "",
  defaultLanguage: "en",
  defaultCurrency: "USD",
  defaultTimezone: "Asia/Phnom_Penh",
  publishingEnabled: true,
  reportingEnabled: true,
  rankingsEnabled: true,
  maintenanceMode: false,
};

const KEY_MAP: Record<keyof SiteSettings, string> = {
  siteName: "site_name",
  tagline: "tagline",
  description: "description",
  contactEmail: "contact_email",
  contactPhone: "contact_phone",
  defaultLanguage: "default_language",
  defaultCurrency: "default_currency",
  defaultTimezone: "default_timezone",
  publishingEnabled: "publishing_enabled",
  reportingEnabled: "reporting_enabled",
  rankingsEnabled: "rankings_enabled",
  maintenanceMode: "maintenance_mode",
};

export async function getSiteSettings(): Promise<SiteSettings> {
  try {
    const rows = await db.select().from(siteSettings);
    const values = new Map(rows.map((row) => [row.key, row.value]));
    const settings = { ...DEFAULT_SETTINGS };
    for (const [field, key] of Object.entries(KEY_MAP) as Array<
      [keyof SiteSettings, string]
    >) {
      const value = values.get(key);
      if (value === undefined || value === null) continue;
      if (typeof DEFAULT_SETTINGS[field] === "boolean") {
        (settings[field] as boolean) = Boolean(value);
      } else {
        (settings[field] as string) = String(value);
      }
    }
    return settings;
  } catch (error) {
    console.error("Could not load site settings", error);
    return DEFAULT_SETTINGS;
  }
}

export async function writeSiteSettings(
  values: Partial<Record<keyof SiteSettings, unknown>>,
  updatedBy: string,
) {
  const entries = Object.entries(values) as Array<
    [keyof SiteSettings, unknown]
  >;
  for (const [field, value] of entries) {
    if (!(field in KEY_MAP)) continue;
    await db
      .insert(siteSettings)
      .values({
        key: KEY_MAP[field],
        value: value as unknown,
        group: field === "maintenanceMode" ? "platform" : "general",
        updatedBy,
      })
      .onConflictDoUpdate({
        target: siteSettings.key,
        set: {
          value: value as unknown,
          updatedBy,
          updatedAt: new Date(),
        },
      });
  }
}
