import { boolean, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";
import { organization } from "./auth";

/* Inbox: customers, conversations, messages. Everything is scoped by organizationId (the shop). */

export const customerLanguage = pgEnum("customer_language", ["derja", "arabizi", "fr", "ar"]);
export const conversationChannel = pgEnum("conversation_channel", ["messenger", "comment"]);
export const conversationStatus = pgEnum("conversation_status", ["ai", "needs_you", "you", "closed"]);
export const messageSender = pgEnum("message_sender", ["customer", "assistant", "seller"]);

export const customer = pgTable(
  "customer",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    /** Page-scoped user ID from Messenger. */
    facebookPsid: text("facebook_psid").notNull(),
    name: text("name").notNull(),
    avatarUrl: text("avatar_url"),
    /** E.164, e.g. +21620123456 */
    phone: text("phone"),
    city: text("city"),
    language: customerLanguage("language"),
    firstMessageAt: timestamp("first_message_at").notNull(),
    /** e.g. "Commentaire sur « Robe bleu marine »" */
    sourceLabel: text("source_label"),
  },
  (t) => [uniqueIndex("customer_org_psid_unique").on(t.organizationId, t.facebookPsid)],
);

export const conversation = pgTable(
  "conversation",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    customerId: text("customer_id")
      .notNull()
      .references(() => customer.id, { onDelete: "cascade" }),
    channel: conversationChannel("channel").notNull(),
    status: conversationStatus("status").notNull().default("ai"),
    assistantActive: boolean("assistant_active").notNull().default(true),
    pinned: boolean("pinned").notNull().default(false),
    lastMessageAt: timestamp("last_message_at").notNull(),
    lastMessagePreview: text("last_message_preview").notNull().default(""),
    unreadCount: integer("unread_count").notNull().default(0),
  },
  (t) => [
    index("conversation_org_status_last_idx").on(t.organizationId, t.status, t.lastMessageAt.desc()),
    index("conversation_org_last_idx").on(t.organizationId, t.lastMessageAt.desc()),
    index("conversation_customer_idx").on(t.customerId),
  ],
);

/** Rich content attached to a message (rendered as cards in the chat). */
export type MessageAttachment =
  | { type: "product"; name: string; details: string; price: number }
  | {
      type: "order_summary";
      lines: { label: string; amount: number }[];
      delivery: { label: string; amount: number };
      total: number;
      prompt?: string;
    };

export const message = pgTable(
  "message",
  {
    id: text("id").primaryKey(),
    conversationId: text("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    sender: messageSender("sender").notNull(),
    text: text("text").notNull().default(""),
    /** Messenger mid, for deduplication once the webhook exists. */
    facebookMessageId: text("facebook_message_id").unique(),
    attachments: jsonb("attachments").$type<MessageAttachment[]>(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("message_conversation_created_idx").on(t.conversationId, t.createdAt)],
);
