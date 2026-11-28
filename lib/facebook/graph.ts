import { createHmac } from "node:crypto";
import { env } from "@/lib/env";

/**
 * Minimal Graph API client (server only). Endpoints follow Meta's docs:
 * - Login dialog / code exchange: facebook-login/guides/advanced/manual-flow
 * - Long-lived tokens, Page tokens: facebook-login/guides/access-tokens/get-long-lived
 * - Login for Business (config_id): facebook-login/facebook-login-for-business
 * - Page webhooks: graph-api/reference/page/subscribed_apps, messenger-platform/webhooks
 * - appsecret_proof: graph-api/guides/secure-requests (HMAC-SHA256 of the token, app secret as key)
 *
 * Tokens are never logged or put in error messages, and never leave the server.
 */

const GRAPH = `https://graph.facebook.com/${env.META_GRAPH_VERSION}`;

/** Permissions the step needs (must also be in the Login for Business configuration). */
export const REQUIRED_PERMISSIONS = ["pages_show_list", "pages_manage_metadata", "pages_messaging"] as const;

/** Page tasks that allow subscribing the app to the page's webhooks. */
const TASKS_ALLOWED = ["MANAGE", "MODERATE", "CREATE_CONTENT"];

export const FACEBOOK_REDIRECT_URI = `${env.BETTER_AUTH_URL}/api/facebook/callback`;

/** Error from the Graph API, safe to log (no tokens). */
export class GraphError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code?: number,
    readonly subcode?: number,
  ) {
    super(message);
    this.name = "GraphError";
  }
}

function appSecretProof(token: string) {
  return createHmac("sha256", env.META_APP_SECRET).update(token).digest("hex");
}

/** App access token ("{app-id}|{app-secret}"), for app-level calls. Server only. */
function appAccessToken() {
  return `${env.META_APP_ID}|${env.META_APP_SECRET}`;
}

async function graph<T>(
  path: string,
  { method = "GET", token, params = {} }: { method?: "GET" | "POST" | "DELETE"; token?: string; params?: Record<string, string> },
): Promise<T> {
  const url = new URL(path.startsWith("http") ? path : `${GRAPH}${path}`);
  const body = new URLSearchParams(params);
  if (token) {
    body.set("access_token", token);
    body.set("appsecret_proof", appSecretProof(token));
  }
  // GET/DELETE: params in the query string. POST: in the form body (keeps tokens out of URLs in logs).
  let init: RequestInit = { method, cache: "no-store" };
  if (method === "POST") {
    init = { ...init, body, headers: { "Content-Type": "application/x-www-form-urlencoded" } };
  } else {
    body.forEach((v, k) => url.searchParams.set(k, v));
  }

  const res = await fetch(url, init);
  const json = (await res.json().catch(() => ({}))) as {
    error?: { message?: string; code?: number; error_subcode?: number };
  } & T;
  if (!res.ok || json.error) {
    const e = json.error ?? {};
    throw new GraphError(e.message ?? `Graph API error ${res.status}`, res.status, e.code, e.error_subcode);
  }
  return json;
}

/* ---------- Login ---------- */

/** Facebook Login for Business dialog (config_id replaces scope). */
export function buildLoginDialogUrl(state: string) {
  const url = new URL(`https://www.facebook.com/${env.META_GRAPH_VERSION}/dialog/oauth`);
  url.searchParams.set("client_id", env.META_APP_ID);
  url.searchParams.set("config_id", env.META_LOGIN_CONFIG_ID);
  url.searchParams.set("redirect_uri", FACEBOOK_REDIRECT_URI);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("state", state);
  return url.toString();
}

type TokenResponse = { access_token: string; token_type?: string; expires_in?: number };

/** code → short-lived user token. redirect_uri must match the dialog's. */
export async function exchangeCodeForUserToken(code: string) {
  const res = await graph<TokenResponse>("/oauth/access_token", {
    params: {
      client_id: env.META_APP_ID,
      client_secret: env.META_APP_SECRET,
      redirect_uri: FACEBOOK_REDIRECT_URI,
      code,
    },
  });
  return res.access_token;
}

/** Short-lived → long-lived user token (~60 days). Page tokens derived from it don't expire. */
export async function exchangeForLongLivedUserToken(shortLived: string) {
  const res = await graph<TokenResponse>("/oauth/access_token", {
    params: {
      grant_type: "fb_exchange_token",
      client_id: env.META_APP_ID,
      client_secret: env.META_APP_SECRET,
      fb_exchange_token: shortLived,
    },
  });
  return res.access_token;
}

/** Permissions the user actually granted. */
export async function getGrantedPermissions(userToken: string) {
  const res = await graph<{ data: { permission: string; status: string }[] }>("/me/permissions", { token: userToken });
  return res.data.filter((p) => p.status === "granted").map((p) => p.permission);
}

export function missingPermissions(granted: string[]) {
  return REQUIRED_PERMISSIONS.filter((p) => !granted.includes(p));
}

/* ---------- Pages ---------- */

export type FacebookPageWithToken = { id: string; name: string; category: string; accessToken: string };

type AccountsResponse = {
  data: { id: string; name: string; category?: string; access_token?: string; tasks?: string[] }[];
  paging?: { next?: string };
};

/** Pages the user can manage (follows pagination, max 10 pages of results). */
export async function getManagedPages(userToken: string): Promise<FacebookPageWithToken[]> {
  const pages: FacebookPageWithToken[] = [];
  let next: string | undefined = "/me/accounts";
  for (let i = 0; next && i < 10; i++) {
    const res: AccountsResponse = await graph<AccountsResponse>(next, {
      token: userToken,
      params: i === 0 ? { fields: "id,name,category,access_token,tasks", limit: "100" } : {},
    });
    for (const p of res.data) {
      const canManage = !p.tasks || p.tasks.some((t) => TASKS_ALLOWED.includes(t));
      if (p.access_token && canManage) {
        pages.push({ id: p.id, name: p.name, category: p.category ?? "", accessToken: p.access_token });
      }
    }
    next = res.paging?.next;
  }
  return pages;
}

/** Subscribe the app to the page's Messenger webhooks (Page token). */
export async function subscribePage(pageId: string, pageToken: string) {
  const res = await graph<{ success: boolean | string }>(`/${encodeURIComponent(pageId)}/subscribed_apps`, {
    method: "POST",
    token: pageToken,
    params: { subscribed_fields: "messages,messaging_postbacks" },
  });
  if (res.success !== true && res.success !== "true") throw new GraphError("subscribed_apps did not succeed", 200);
}

/** Remove the app's webhook subscription from the page (App token, per the reference). */
export async function unsubscribePage(pageId: string) {
  await graph<{ success: boolean }>(`/${encodeURIComponent(pageId)}/subscribed_apps`, {
    method: "DELETE",
    token: appAccessToken(),
  });
}
