ALTER TABLE "destinations" ADD COLUMN "code" text;--> statement-breakpoint
ALTER TABLE "destinations" ADD COLUMN "name_km" text;--> statement-breakpoint
ALTER TABLE "destinations" ADD COLUMN "capital" text;--> statement-breakpoint
ALTER TABLE "destinations" ADD COLUMN "region" text;--> statement-breakpoint
ALTER TABLE "destinations" ADD COLUMN "area_km2" integer;--> statement-breakpoint
ALTER TABLE "destinations" ADD COLUMN "population" integer;--> statement-breakpoint
ALTER TABLE "destinations" ADD COLUMN "population_year" integer;--> statement-breakpoint
ALTER TABLE "destinations" ADD COLUMN "borders" jsonb;--> statement-breakpoint
ALTER TABLE "destinations" ADD CONSTRAINT "destinations_code_unique" UNIQUE("code");
