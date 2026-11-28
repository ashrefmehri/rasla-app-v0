CREATE TABLE "facebook_connection" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"page_id" text NOT NULL,
	"page_name" text NOT NULL,
	"page_access_token_encrypted" text NOT NULL,
	"granted_permissions" text[] DEFAULT '{}' NOT NULL,
	"connected_at" timestamp DEFAULT now() NOT NULL,
	"connected_by_user_id" text,
	CONSTRAINT "facebook_connection_organization_id_unique" UNIQUE("organization_id"),
	CONSTRAINT "facebook_connection_page_id_unique" UNIQUE("page_id")
);
--> statement-breakpoint
CREATE TABLE "facebook_pending_connection" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"organization_id" text NOT NULL,
	"pages_encrypted" text NOT NULL,
	"granted_permissions" text[] DEFAULT '{}' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"expires_at" timestamp NOT NULL,
	CONSTRAINT "facebook_pending_connection_user_id_unique" UNIQUE("user_id")
);
--> statement-breakpoint
ALTER TABLE "facebook_connection" ADD CONSTRAINT "facebook_connection_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "facebook_connection" ADD CONSTRAINT "facebook_connection_connected_by_user_id_user_id_fk" FOREIGN KEY ("connected_by_user_id") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "facebook_pending_connection" ADD CONSTRAINT "facebook_pending_connection_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "facebook_pending_connection" ADD CONSTRAINT "facebook_pending_connection_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "facebook_pending_expires_idx" ON "facebook_pending_connection" USING btree ("expires_at");