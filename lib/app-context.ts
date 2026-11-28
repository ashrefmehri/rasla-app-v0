import { cache } from "react";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { member, organization } from "@/db/schema";
import { getOnboardingStatus } from "@/lib/onboarding-status";
import { requireSession } from "@/lib/session";

/**
 * Everything an /app page needs: signed-in user, their shop, onboarding status.
 * Redirects to /connexion (no session) or /bienvenue/boutique (no shop).
 * cache(): the layout and the page share one lookup per request.
 */
export const getAppContext = cache(async () => {
  const session = await requireSession();
  const userId = session.user.id;

  // Active shop if set, otherwise the user's first shop. Always checked against membership.
  const activeId = session.session.activeOrganizationId;
  const rows = await db
    .select({
      id: organization.id,
      name: organization.name,
      ownerName: organization.ownerName,
      phone: organization.phone,
      facebookPageId: organization.facebookPageId,
      assistantActive: organization.assistantActive,
    })
    .from(member)
    .innerJoin(organization, eq(member.organizationId, organization.id))
    .where(activeId ? and(eq(member.userId, userId), eq(organization.id, activeId)) : eq(member.userId, userId))
    .limit(1);

  let shop = rows[0];
  if (!shop && activeId) {
    // Stale active id (e.g. removed from that shop): fall back to any membership.
    [shop] = await db
      .select({
        id: organization.id,
        name: organization.name,
        ownerName: organization.ownerName,
        phone: organization.phone,
        facebookPageId: organization.facebookPageId,
        assistantActive: organization.assistantActive,
      })
      .from(member)
      .innerJoin(organization, eq(member.organizationId, organization.id))
      .where(eq(member.userId, userId))
      .limit(1);
  }
  if (!shop) redirect("/bienvenue/boutique");

  const status = await getOnboardingStatus(shop.id);
  return {
    user: { id: userId, name: session.user.name, email: session.user.email },
    shop: { ...shop, facebookConnected: !!shop.facebookPageId, assistantActive: !!shop.assistantActive },
    status,
  };
});

export type AppContext = Awaited<ReturnType<typeof getAppContext>>;
