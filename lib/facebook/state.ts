import { randomBytes, timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";

/** OAuth state cookie for the Facebook connect flow (CSRF protection). */
export const STATE_COOKIE = "rasla_fb_state";
export const STATE_MAX_AGE = 10 * 60; // seconds

export const stateCookieOptions = {
  httpOnly: true,
  // Secure everywhere except plain-http local dev (some browsers drop Secure cookies on http://localhost).
  secure: env.BETTER_AUTH_URL.startsWith("https://"),
  sameSite: "lax" as const,
  path: "/api/facebook",
  maxAge: STATE_MAX_AGE,
};

/** Random state, bound to the user who started the flow: "<random>.<userId>". */
export function createState(userId: string) {
  return `${randomBytes(32).toString("base64url")}.${userId}`;
}

/** Constant-time check that the returned state matches the cookie and the current user. */
export function verifyState(returned: string | null, cookie: string | undefined, userId: string) {
  if (!returned || !cookie) return false;
  const a = Buffer.from(returned);
  const b = Buffer.from(cookie);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return cookie.endsWith(`.${userId}`);
}
