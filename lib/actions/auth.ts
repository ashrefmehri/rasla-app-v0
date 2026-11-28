"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { requireSession, userHasShop } from "@/lib/session";
import { signInSchema, signUpSchema, type SignInInput, type SignUpInput } from "@/lib/validation/auth";
import { fieldErrors, type ActionResult } from "@/lib/validation/errors";
import { shopSchema, type ShopInput } from "@/lib/validation/shop";

const TOO_MANY = "Trop de tentatives, réessayez dans quelques minutes.";
const GENERIC = "Une erreur est survenue. Réessayez.";

/** Same budget as Better Auth's sign-in/sign-up rule: 3 tries per 10 s, per IP and per e-mail. */
async function allowAttempt(action: string, email: string) {
  const ip = clientIp(await headers());
  const opts = { max: 3, windowMs: 10_000 };
  // Evaluate both so each bucket counts the attempt.
  const byIp = rateLimit(`${action}:ip:${ip}`, opts);
  const byEmail = rateLimit(`${action}:email:${email}`, { max: 5, windowMs: 5 * 60_000 });
  return byIp && byEmail;
}

function apiErrorCode(e: unknown): string | undefined {
  if (!(e instanceof APIError)) return undefined;
  if (e.statusCode === 429) return "TOO_MANY_REQUESTS";
  const body = e.body as { code?: string } | undefined;
  return body?.code;
}

export async function signUpAction(input: SignUpInput): Promise<ActionResult<keyof SignUpInput>> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { email, password } = parsed.data;

  if (!(await allowAttempt("sign-up", email))) return { error: TOO_MANY };

  try {
    // name is required by Better Auth; the owner's name is filled in at step 2.
    await auth.api.signUpEmail({ body: { email, password, name: "" }, headers: await headers() });
  } catch (e) {
    const code = apiErrorCode(e);
    if (code?.startsWith("USER_ALREADY_EXISTS"))
      return { fieldErrors: { email: "Un compte existe déjà avec cet e-mail." } };
    if (code === "TOO_MANY_REQUESTS") return { error: TOO_MANY };
    if (code === "PASSWORD_TOO_SHORT") return { fieldErrors: { password: "8 caractères minimum." } };
    console.error("[auth] sign-up failed", e);
    return { error: GENERIC };
  }
  redirect("/bienvenue/boutique");
}

export async function signInAction(input: SignInInput): Promise<ActionResult<keyof SignInInput>> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { email, password, rememberMe } = parsed.data;

  if (!(await allowAttempt("sign-in", email))) return { error: TOO_MANY };

  let userId: string;
  try {
    const res = await auth.api.signInEmail({
      body: { email, password, rememberMe },
      headers: await headers(),
    });
    userId = res.user.id;
  } catch (e) {
    const code = apiErrorCode(e);
    if (code === "INVALID_EMAIL_OR_PASSWORD") return { error: "E-mail ou mot de passe incorrect." };
    if (code === "TOO_MANY_REQUESTS") return { error: TOO_MANY };
    console.error("[auth] sign-in failed", e);
    return { error: GENERIC };
  }
  redirect((await userHasShop(userId)) ? "/app" : "/bienvenue/boutique");
}

function slugify(name: string) {
  const base = name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
  const suffix = crypto.randomUUID().slice(0, 6);
  return `${base || "boutique"}-${suffix}`;
}

/** Step 2: create the shop (organization, set active) and save the owner's name. */
export async function createShopAction(input: ShopInput): Promise<ActionResult<keyof ShopInput>> {
  const session = await requireSession();
  const parsed = shopSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { ownerName, shopName, phone } = parsed.data;

  const h = await headers();
  try {
    if (!(await userHasShop(session.user.id))) {
      // createOrganization also makes it the session's active organization.
      await auth.api.createOrganization({
        body: { name: shopName, slug: slugify(shopName), ownerName, phone },
        headers: h,
      });
    }
    await auth.api.updateUser({ body: { name: ownerName }, headers: h });
  } catch (e) {
    console.error("[onboarding] create shop failed", e);
    return { error: GENERIC };
  }
  redirect("/bienvenue/facebook");
}

export async function signOutAction() {
  await auth.api.signOut({ headers: await headers() });
  redirect("/connexion");
}
