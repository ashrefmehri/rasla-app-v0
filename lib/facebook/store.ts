import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { facebookConnection, facebookPendingConnection, organization } from "@/db/schema";
import { decrypt, encrypt } from "@/lib/crypto";
import type { FacebookPageWithToken } from "./graph";

/** How long the user has to pick a page after logging in with Facebook. */
const PENDING_TTL_MS = 15 * 60 * 1000;

/** Save the pages returned by Facebook (tokens encrypted), replacing any older list. */
export async function savePendingPages(input: {
  userId: string;
  organizationId: string;
  pages: FacebookPageWithToken[];
  grantedPermissions: string[];
}) {
  const values = {
    id: crypto.randomUUID(),
    userId: input.userId,
    organizationId: input.organizationId,
    pagesEncrypted: encrypt(JSON.stringify(input.pages)),
    grantedPermissions: input.grantedPermissions,
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + PENDING_TTL_MS),
  };
  await db
    .insert(facebookPendingConnection)
    .values(values)
    .onConflictDoUpdate({
      target: facebookPendingConnection.userId,
      set: {
        organizationId: values.organizationId,
        pagesEncrypted: values.pagesEncrypted,
        grantedPermissions: values.grantedPermissions,
        createdAt: values.createdAt,
        expiresAt: values.expiresAt,
      },
    });
}

/** The user's pending pages for this shop, with tokens (server only). null if none or expired. */
export async function getPendingPages(userId: string, organizationId: string) {
  const [row] = await db
    .select()
    .from(facebookPendingConnection)
    .where(
      and(
        eq(facebookPendingConnection.userId, userId),
        eq(facebookPendingConnection.organizationId, organizationId),
        gt(facebookPendingConnection.expiresAt, new Date()),
      ),
    )
    .limit(1);
  if (!row) return null;
  return {
    pages: JSON.parse(decrypt(row.pagesEncrypted)) as FacebookPageWithToken[],
    grantedPermissions: row.grantedPermissions,
  };
}

export async function deletePendingPages(userId: string) {
  await db.delete(facebookPendingConnection).where(eq(facebookPendingConnection.userId, userId));
}

/** Connected page of a shop (no token). */
export async function getConnection(organizationId: string) {
  const [row] = await db
    .select({
      pageId: facebookConnection.pageId,
      pageName: facebookConnection.pageName,
      connectedAt: facebookConnection.connectedAt,
    })
    .from(facebookConnection)
    .where(eq(facebookConnection.organizationId, organizationId))
    .limit(1);
  return row ?? null;
}

/** Page already connected to another shop? */
export async function isPageTakenByOtherShop(pageId: string, organizationId: string) {
  const [row] = await db
    .select({ organizationId: facebookConnection.organizationId })
    .from(facebookConnection)
    .where(eq(facebookConnection.pageId, pageId))
    .limit(1);
  return !!row && row.organizationId !== organizationId;
}

/** Save (or replace) the shop's page; keeps organization.facebookPageId in sync. */
export async function saveConnection(input: {
  organizationId: string;
  userId: string;
  page: FacebookPageWithToken;
  grantedPermissions: string[];
}) {
  const tokenEncrypted = encrypt(input.page.accessToken);
  await db.transaction(async (tx) => {
    await tx
      .insert(facebookConnection)
      .values({
        id: crypto.randomUUID(),
        organizationId: input.organizationId,
        pageId: input.page.id,
        pageName: input.page.name,
        pageAccessTokenEncrypted: tokenEncrypted,
        grantedPermissions: input.grantedPermissions,
        connectedAt: new Date(),
        connectedByUserId: input.userId,
      })
      .onConflictDoUpdate({
        target: facebookConnection.organizationId,
        set: {
          pageId: input.page.id,
          pageName: input.page.name,
          pageAccessTokenEncrypted: tokenEncrypted,
          grantedPermissions: input.grantedPermissions,
          connectedAt: new Date(),
          connectedByUserId: input.userId,
        },
      });
    await tx
      .update(organization)
      .set({ facebookPageId: input.page.id })
      .where(eq(organization.id, input.organizationId));
  });
}

export async function deleteConnection(organizationId: string) {
  await db.transaction(async (tx) => {
    await tx.delete(facebookConnection).where(eq(facebookConnection.organizationId, organizationId));
    await tx.update(organization).set({ facebookPageId: null }).where(eq(organization.id, organizationId));
  });
}
