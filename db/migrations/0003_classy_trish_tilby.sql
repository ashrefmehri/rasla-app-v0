CREATE TYPE "public"."conversation_channel" AS ENUM('messenger', 'comment');--> statement-breakpoint
CREATE TYPE "public"."conversation_status" AS ENUM('ai', 'needs_you', 'you', 'closed');--> statement-breakpoint
CREATE TYPE "public"."customer_language" AS ENUM('derja', 'arabizi', 'fr', 'ar');--> statement-breakpoint
CREATE TYPE "public"."message_sender" AS ENUM('customer', 'assistant', 'seller');--> statement-breakpoint
CREATE TABLE "conversation" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"customer_id" text NOT NULL,
	"channel" "conversation_channel" NOT NULL,
	"status" "conversation_status" DEFAULT 'ai' NOT NULL,
	"assistant_active" boolean DEFAULT true NOT NULL,
	"pinned" boolean DEFAULT false NOT NULL,
	"last_message_at" timestamp NOT NULL,
	"last_message_preview" text DEFAULT '' NOT NULL,
	"unread_count" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "customer" (
	"id" text PRIMARY KEY NOT NULL,
	"organization_id" text NOT NULL,
	"facebook_psid" text NOT NULL,
	"name" text NOT NULL,
	"avatar_url" text,
	"phone" text,
	"city" text,
	"language" "customer_language",
	"first_message_at" timestamp NOT NULL,
	"source_label" text
);
--> statement-breakpoint
CREATE TABLE "message" (
	"id" text PRIMARY KEY NOT NULL,
	"conversation_id" text NOT NULL,
	"sender" "message_sender" NOT NULL,
	"text" text DEFAULT '' NOT NULL,
	"facebook_message_id" text,
	"attachments" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "message_facebook_message_id_unique" UNIQUE("facebook_message_id")
);
--> statement-breakpoint
ALTER TABLE "conversation" ADD CONSTRAINT "conversation_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "conversation" ADD CONSTRAINT "conversation_customer_id_customer_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customer"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "customer" ADD CONSTRAINT "customer_organization_id_organization_id_fk" FOREIGN KEY ("organization_id") REFERENCES "public"."organization"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "message" ADD CONSTRAINT "message_conversation_id_conversation_id_fk" FOREIGN KEY ("conversation_id") REFERENCES "public"."conversation"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "conversation_org_status_last_idx" ON "conversation" USING btree ("organization_id","status","last_message_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "conversation_org_last_idx" ON "conversation" USING btree ("organization_id","last_message_at" DESC NULLS LAST);--> statement-breakpoint
CREATE INDEX "conversation_customer_idx" ON "conversation" USING btree ("customer_id");--> statement-breakpoint
CREATE UNIQUE INDEX "customer_org_psid_unique" ON "customer" USING btree ("organization_id","facebook_psid");--> statement-breakpoint
CREATE INDEX "message_conversation_created_idx" ON "message" USING btree ("conversation_id","created_at");