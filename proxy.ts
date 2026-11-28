import { NextResponse, type NextRequest } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

/**
 * Optimistic redirects from the cookie only (no database call here).
 * The real session check runs on the server in lib/session.ts and lib/app-context.ts.
 *
 * - /app/*, /bienvenue/* without a session cookie → /connexion
 * - /connexion, /inscription with a session cookie → /app
 *
 * A cookie can be stale (expired or revoked session). The server check then sends
 * the user to /connexion?session=expiree; we let that through instead of bouncing
 * back to /app, which would loop.
 */
// Must match the redirect in lib/session.ts (requireSession).
const STALE_SESSION_PARAM = "session";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const hasCookie = !!getSessionCookie(request);
  const isGuestPage = pathname === "/connexion" || pathname === "/inscription";

  if (isGuestPage) {
    if (hasCookie && !searchParams.has(STALE_SESSION_PARAM)) {
      return NextResponse.redirect(new URL("/app", request.url));
    }
    return NextResponse.next();
  }

  if (!hasCookie) {
    return NextResponse.redirect(new URL("/connexion", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/bienvenue/:path*", "/connexion", "/inscription"],
};
