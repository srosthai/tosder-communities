ALTER TABLE "template_activities" ADD COLUMN IF NOT EXISTS "time_label" text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE "template_activities" ADD COLUMN IF NOT EXISTS "map_url" text DEFAULT '' NOT NULL;
--> statement-breakpoint
ALTER TABLE "template_activities" ADD COLUMN IF NOT EXISTS "gallery_urls" jsonb DEFAULT '[]'::jsonb NOT NULL;
