CREATE TABLE "treatwell_months" (
	"month" text PRIMARY KEY NOT NULL,
	"total_cents" integer DEFAULT 0 NOT NULL,
	"services" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"marketplace_cents" integer DEFAULT 0 NOT NULL,
	"widget_cents" integer DEFAULT 0 NOT NULL,
	"direct_cents" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
