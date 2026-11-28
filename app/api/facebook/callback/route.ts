import { NextResponse, type NextRequest } from "next/server";
import { getAppContext } from "@/lib/app-context";
import {
  exchangeCodeForUserToken,
  exchangeForLongLivedUserToken,
  getGrantedPermissions,
  getManagedPages,
  GraphError,
  missingPermissions,
} from "@/lib/facebook/graph";
import { STATE_COOKIE, stateCookieOptions, verifyState } from "@/lib/facebook/state";
import { savePendingPages } from "@/lib/facebook/store";

type ErrorCode = "annule" | "aucune-page" | "permissions" | "echec";

/**
 * Facebook redirects here after the login dialog.
 * Success → pages saved (encrypted, short-lived) → /bienvenue/facebook/page.
 * Failure → /bienvenue/facebook?erreur=<code>. Tokens never appear in URLs or logs.
 */
export async function GET(request: NextRequest) {
  const { user, shop } = await getAppContext();
  const params = request.nextUrl.searchParams;
  const cookieState = request.cookies.get(STATE_COOKIE)?.value;

  const go = (path: string) => {
    const res = NextResponse.redirect(new URL(path, request.url));
    // One-time state: always clear it.
    res.cookies.set(STATE_COOKIE, "", { ...stateCookieOptions, maxAge: 0 });
    return res;
  };
  const fail = (code: ErrorCode) => go(`/bienvenue/facebook?erreur=${code}`);

  if (!verifyState(params.get("state"), cookieState, user.id)) return fail("echec");

  // Cancelled in the dialog: ?error=access_denied&error_reason=user_denied
  if (params.get("error")) {
    return fail(params.get("error_reason") === "user_denied" || params.get("error") === "access_denied" ? "annule" : "echec");
  }

  const code = params.get("code");
  if (!code) return fail("echec");

  try {
    const shortLived = await exchangeCodeForUserToken(code);
    const userToken = await exchangeForLongLivedUserToken(shortLived);

    const granted = await getGrantedPermissions(userToken);
    if (missingPermissions(granted).length > 0) return fail("permissions");

    const pages = await getManagedPages(userToken);
    if (pages.length === 0) return fail("aucune-page");

    // The user token is not stored: page tokens from a long-lived user token don't expire.
    await savePendingPages({ userId: user.id, organizationId: shop.id, pages, grantedPermissions: granted });
  } catch (e) {
    // GraphError messages come from Meta and contain no tokens.
    const detail = e instanceof GraphError ? `${e.status} ${e.code ?? ""}/${e.subcode ?? ""} ${e.message}` : String(e);
    console.error("[facebook] callback failed:", detail);
    return fail("echec");
  }

  return go("/bienvenue/facebook/page");
}
