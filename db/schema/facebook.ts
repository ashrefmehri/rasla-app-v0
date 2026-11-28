import { index, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { organization, user } from "./auth";

/**
 * The Facebook page connected to a shop (one per shop, one shop per page).
 * The page token is encrypted (lib/crypto.ts) and never leaves the server.
 */
export const facebookConnection = pgTable(
  "facebook_connection",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id")
      .notNull()
      .unique()
      .references(() => organization.id, { onDelete: "cascade" }),
    pageId: text("page_id").notNull().unique(),
    pageName: text("page_name").notNull(),
    pageAccessTokenEncrypted: text("page_access_token_encrypted").notNull(),
    grantedPermissions: text("granted_permissions").array().notNull().default([]),
    connectedAt: timestamp("connected_at").defaultNow().notNull(),
    connectedByUserId: text("connected_by_user_id").references(() => user.id, { onDelete: "set null" }),
  },
);

/**
 * Short-lived list of pages returned by Facebook after login, waiting for the
 * user to pick one on /bienvenue/facebook/page. One per user, expires in minutes.
 * `pagesEncrypted` = encrypted JSON of [{ id, name, category, accessToken }].
 */
export const facebookPendingConnection = pgTable(
  "facebook_pending_connection",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .unique()
      .references(() => user.id, { onDelete: "cascade" }),
    organizationId: text("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    pagesEncrypted: text("pages_encrypted").notNull(),
    grantedPermissions: text("granted_permissions").array().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    expiresAt: timestamp("expires_at").notNull(),
  },
  (t) => [index("facebook_pending_expires_idx").on(t.expiresAt)],
);
