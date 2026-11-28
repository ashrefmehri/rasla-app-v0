"use server";

import { redirect, RedirectType } from "next/navigation";
import { getAppContext } from "@/lib/app-context";
import { GraphError, subscribePage, unsubscribePage } from "@/lib/facebook/graph";
import {
  deleteConnection,
  deletePendingPages,
  getConnection,
  getPendingPages,
  isPageTakenByOtherShop,
  saveConnection,
} from "@/lib/facebook/store";

function logGraph(where: string, e: unknown) {
  const detail = e instanceof GraphError ? `${e.status} ${e.code ?? ""}/${e.subcode ?? ""} ${e.message}` : String(e);
  console.error(`[facebook] ${where}:`, detail);
}

/** Connect the chosen page: checked against this user's pending list, never trusted from the client. */
export async function connectPage(pageId: string): Promise<{ error?: string }> {
  const { user, shop } = await getAppContext();

  const pending = await getPendingPages(user.id, shop.id);
  if (!pending) redirect("/bienvenue/facebook?erreur=echec", RedirectType.replace);

  const page = pending.pages.find((p) => p.id === pageId);
  if (!page) return { error: "Cette page ne fait pas partie de vos pages. Choisissez-en une dans la liste." };

  if (await isPageTakenByOtherShop(page.id, shop.id)) {
    return { error: "Cette page est déjà connectée à une autre boutique Rasla." };
  }

  try {
    await subscribePage(page.id, page.accessToken);
  } catch (e) {
    logGraph("subscribe failed", e);
    return { error: "La connexion a échoué. Réessayez dans un instant." };
  }

  await saveConnection({ organizationId: shop.id, userId: user.id, page, grantedPermissions: pending.grantedPermissions });
  await deletePendingPages(user.id);
  redirect("/bienvenue/produits", RedirectType.replace);
}

/** Stop webhooks for the page and forget its token. */
export async function disconnectPage() {
  const { shop } = await getAppContext();
  const connection = await getConnection(shop.id);
  if (connection) {
    try {
      await unsubscribePage(connection.pageId);
    } catch (e) {
      // The page may already be gone or the app removed on Facebook: still forget it here.
      logGraph("unsubscribe failed", e);
    }
    await deleteConnection(shop.id);
  }
  redirect("/app/connexions?deconnectee=1", RedirectType.replace);
}
