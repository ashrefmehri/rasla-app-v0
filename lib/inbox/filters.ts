/**
 * Inbox filters, kept in the URL: ?dossier=…&canal=…&onglet=…
 * Client-safe (no DB). Used by links, the mobile folder select and the queries.
 */

export const folders = [
  { id: "besoin", label: "Besoin de vous" },
  { id: "ia", label: "L'IA répond" },
  { id: "vous", label: "Vous" },
  { id: "ouvertes", label: "Toutes ouvertes" },
  { id: "commande", label: "Commande créée" },
  { id: "terminees", label: "Terminées" },
] as const;
export type FolderId = (typeof folders)[number]["id"];

export const channels = [
  { id: "messenger", label: "Messenger" },
  { id: "comment", label: "Commentaires" },
] as const;
export type ChannelId = (typeof channels)[number]["id"];

export const tabs = [
  { id: "toutes", label: "Toutes" },
  { id: "non-lues", label: "Non lues" },
  { id: "archivees", label: "Archivées" },
] as const;
export type TabId = (typeof tabs)[number]["id"];

export type InboxFilters = { dossier: FolderId; canal: ChannelId | null; onglet: TabId };

const pick = <T extends string>(v: unknown, allowed: readonly { id: T }[], fallback: T): T =>
  typeof v === "string" && allowed.some((a) => a.id === v) ? (v as T) : fallback;

export function parseFilters(sp: Record<string, string | string[] | undefined>): InboxFilters {
  const canal = typeof sp.canal === "string" && channels.some((c) => c.id === sp.canal) ? (sp.canal as ChannelId) : null;
  return {
    dossier: pick(sp.dossier, folders, "ouvertes"),
    canal,
    onglet: pick(sp.onglet, tabs, "toutes"),
  };
}

/** Query string for a filter set (defaults omitted). */
export function filtersQuery(f: Partial<InboxFilters>): string {
  const q = new URLSearchParams();
  if (f.dossier && f.dossier !== "ouvertes") q.set("dossier", f.dossier);
  if (f.canal) q.set("canal", f.canal);
  if (f.onglet && f.onglet !== "toutes") q.set("onglet", f.onglet);
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function inboxHref(f: Partial<InboxFilters>, conversationId?: string) {
  return `/app/messages${conversationId ? `/${conversationId}` : ""}${filtersQuery(f)}`;
}

export const languageLabels = {
  derja: "Derja",
  arabizi: "Derja (arabizi)",
  fr: "Français",
  ar: "Arabe",
} as const;
