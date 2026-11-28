import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { member } from "@/db/schema";
import { auth } from "@/lib/auth";

/**
 * Data Access Layer: the real session checks. Used by pages (inside <Suspense>,
 * Cache Components) and by every server action. proxy.ts only does a fast cookie check.
 */
export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}

/**
 * Signed-in session, or redirect to /connexion.
 * If we get here without a valid session, proxy.ts saw a cookie, so it's stale:
 * the ?session=expiree flag tells the proxy not to bounce the user back to /app.
 */
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/connexion?session=expiree");
  return session;
}

/** Signed-in users don't need /connexion or /inscription. */
export async function redirectIfSignedIn() {
  if (await getSession()) redirect("/app");
}

export async function userHasShop(userId: string) {
  const rows = await db.select({ id: member.id }).from(member).where(eq(member.userId, userId)).limit(1);
  return rows.length > 0;
}
