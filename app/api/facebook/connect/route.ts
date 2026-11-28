import { NextResponse } from "next/server";
import { getAppContext } from "@/lib/app-context";
import { buildLoginDialogUrl } from "@/lib/facebook/graph";
import { createState, STATE_COOKIE, stateCookieOptions } from "@/lib/facebook/state";

/**
 * Starts Facebook Login for Business. Requires a session and a shop
 * (getAppContext redirects to /connexion or /bienvenue/boutique otherwise).
 */
export async function GET() {
  const { user } = await getAppContext();
  const state = createState(user.id);
  const res = NextResponse.redirect(buildLoginDialogUrl(state));
  res.cookies.set(STATE_COOKIE, state, stateCookieOptions);
  return res;
}
