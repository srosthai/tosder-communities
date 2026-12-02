CREATE TYPE "public"."activity_type" AS ENUM('Attraction', 'Food', 'Transportation', 'Accommodation', 'Shopping', 'Rest', 'Adventure', 'Other');--> statement-breakpoint
CREATE TYPE "public"."template_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."travel_category" AS ENUM('Temples', 'Beaches', 'Mountains', 'Nature', 'Culture', 'Food', 'City', 'Adventure');--> statement-breakpoint
CREATE TABLE "destinations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"slug" text NOT NULL,
	"province" text NOT NULL,
	"description" text NOT NULL,
	"category" "travel_category" NOT NULL,
	"cover_image_url" text NOT NULL,
	"latitude" numeric(9, 6),
	"longitude" numeric(9, 6),
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "destinations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"display_name" text NOT NULL,
	"avatar_url" text,
	"bio" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "template_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_day_id" uuid NOT NULL,
	"title" text NOT NULL,
	"activity_type" "activity_type" NOT NULL,
	"start_time" text NOT NULL,
	"end_time" text NOT NULL,
	"location" text NOT NULL,
	"destination_id" uuid,
	"description" text NOT NULL,
	"estimated_cost" numeric(10, 2) DEFAULT '0' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "template_days" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" uuid NOT NULL,
	"day_number" integer NOT NULL,
	"title" text NOT NULL,
	"description" text
);
--> statement-breakpoint
CREATE TABLE "template_likes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "template_saves" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "template_usage_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" uuid NOT NULL,
	"creator_id" text NOT NULL,
	"user_id" text NOT NULL,
	"trip_id" uuid NOT NULL,
	"ranking_month" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "template_usage_events_trip_id_unique" UNIQUE("trip_id")
);
--> statement-breakpoint
CREATE TABLE "template_views" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"template_id" uuid NOT NULL,
	"user_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "templates" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"creator_id" text NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"description" text NOT NULL,
	"province" text NOT NULL,
	"category" "travel_category" NOT NULL,
	"cover_image_url" text NOT NULL,
	"estimated_budget" numeric(10, 2) DEFAULT '0' NOT NULL,
	"duration_days" integer DEFAULT 1 NOT NULL,
	"status" "template_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "templates_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "trips" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"source_template_id" uuid,
	"source_creator_id" text,
	"title" text NOT NULL,
	"start_date" date,
	"itinerary_data" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "template_activities" ADD CONSTRAINT "template_activities_template_day_id_template_days_id_fk" FOREIGN KEY ("template_day_id") REFERENCES "public"."template_days"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_activities" ADD CONSTRAINT "template_activities_destination_id_destinations_id_fk" FOREIGN KEY ("destination_id") REFERENCES "public"."destinations"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_days" ADD CONSTRAINT "template_days_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_likes" ADD CONSTRAINT "template_likes_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_likes" ADD CONSTRAINT "template_likes_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_saves" ADD CONSTRAINT "template_saves_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_saves" ADD CONSTRAINT "template_saves_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_usage_events" ADD CONSTRAINT "template_usage_events_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_usage_events" ADD CONSTRAINT "template_usage_events_creator_id_profiles_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_usage_events" ADD CONSTRAINT "template_usage_events_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_usage_events" ADD CONSTRAINT "template_usage_events_trip_id_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_views" ADD CONSTRAINT "template_views_template_id_templates_id_fk" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "template_views" ADD CONSTRAINT "template_views_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "templates" ADD CONSTRAINT "templates_creator_id_profiles_id_fk" FOREIGN KEY ("creator_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_user_id_profiles_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_source_template_id_templates_id_fk" FOREIGN KEY ("source_template_id") REFERENCES "public"."templates"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "trips" ADD CONSTRAINT "trips_source_creator_id_profiles_id_fk" FOREIGN KEY ("source_creator_id") REFERENCES "public"."profiles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "destinations_province_idx" ON "destinations" USING btree ("province");--> statement-breakpoint
CREATE INDEX "destinations_category_idx" ON "destinations" USING btree ("category");--> statement-breakpoint
CREATE INDEX "template_activities_day_idx" ON "template_activities" USING btree ("template_day_id");--> statement-breakpoint
CREATE INDEX "template_activities_destination_idx" ON "template_activities" USING btree ("destination_id");--> statement-breakpoint
CREATE UNIQUE INDEX "template_days_template_day_unique" ON "template_days" USING btree ("template_id","day_number");--> statement-breakpoint
CREATE UNIQUE INDEX "template_likes_template_user_unique" ON "template_likes" USING btree ("template_id","user_id");--> statement-breakpoint
CREATE INDEX "template_likes_user_idx" ON "template_likes" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "template_saves_template_user_unique" ON "template_saves" USING btree ("template_id","user_id");--> statement-breakpoint
CREATE INDEX "template_saves_user_idx" ON "template_saves" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "template_usage_template_user_month_unique" ON "template_usage_events" USING btree ("template_id","user_id","ranking_month");--> statement-breakpoint
CREATE INDEX "template_usage_creator_month_idx" ON "template_usage_events" USING btree ("creator_id","ranking_month");--> statement-breakpoint
CREATE INDEX "template_usage_template_idx" ON "template_usage_events" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "template_views_template_idx" ON "template_views" USING btree ("template_id");--> statement-breakpoint
CREATE INDEX "templates_creator_idx" ON "templates" USING btree ("creator_id");--> statement-breakpoint
CREATE INDEX "templates_status_idx" ON "templates" USING btree ("status");--> statement-breakpoint
CREATE INDEX "templates_province_idx" ON "templates" USING btree ("province");--> statement-breakpoint
CREATE INDEX "templates_category_idx" ON "templates" USING btree ("category");--> statement-breakpoint
CREATE INDEX "templates_created_idx" ON "templates" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "trips_user_idx" ON "trips" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "trips_source_template_idx" ON "trips" USING btree ("source_template_id");