import { and, asc, desc, eq, gt, ne, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { conversation, customer, message, type MessageAttachment } from "@/db/schema";
import type { InboxFilters } from "./filters";

/* Server-only inbox reads. Every query is scoped by organizationId. */

/** Conversation has at least one order summary in its messages. */
const hasOrder = sql<boolean>`exists (
  select 1 from ${message}
  where ${message.conversationId} = ${conversation.id}
  and ${message.attachments} @> '[{"type":"order_summary"}]'::jsonb
)`;

export async function getFolderCounts(orgId: string) {
  const [row] = await db
    .select({
      besoin: sql<number>`count(*) filter (where ${conversation.status} = 'needs_you')`.mapWith(Number),
      ia: sql<number>`count(*) filter (where ${conversation.status} = 'ai')`.mapWith(Number),
      vous: sql<number>`count(*) filter (where ${conversation.status} = 'you')`.mapWith(Number),
      ouvertes: sql<number>`count(*) filter (where ${conversation.status} <> 'closed')`.mapWith(Number),
      terminees: sql<number>`count(*) filter (where ${conversation.status} = 'closed')`.mapWith(Number),
      commande: sql<number>`count(*) filter (where ${hasOrder})`.mapWith(Number),
      messenger: sql<number>`count(*) filter (where ${conversation.channel} = 'messenger' and ${conversation.status} <> 'closed')`.mapWith(Number),
      comment: sql<number>`count(*) filter (where ${conversation.channel} = 'comment' and ${conversation.status} <> 'closed')`.mapWith(Number),
    })
    .from(conversation)
    .where(eq(conversation.organizationId, orgId));
  return row;
}
export type FolderCounts = Awaited<ReturnType<typeof getFolderCounts>>;

function folderWhere(f: InboxFilters): SQL[] {
  const w: SQL[] = [];
  // "Archivées" tab = closed conversations, whatever the folder.
  if (f.onglet === "archivees") w.push(eq(conversation.status, "closed"));
  else {
    switch (f.dossier) {
      case "besoin": w.push(eq(conversation.status, "needs_you")); break;
      case "ia": w.push(eq(conversation.status, "ai")); break;
      case "vous": w.push(eq(conversation.status, "you")); break;
      case "terminees": w.push(eq(conversation.status, "closed")); break;
      case "commande": w.push(hasOrder); break;
      default: w.push(ne(conversation.status, "closed"));
    }
    if (f.onglet === "non-lues") w.push(gt(conversation.unreadCount, 0));
  }
  if (f.canal) w.push(eq(conversation.channel, f.canal));
  return w;
}

export async function listConversations(orgId: string, f: InboxFilters) {
  return db
    .select({
      id: conversation.id,
      status: conversation.status,
      pinned: conversation.pinned,
      lastMessageAt: conversation.lastMessageAt,
      lastMessagePreview: conversation.lastMessagePreview,
      unreadCount: conversation.unreadCount,
      customerName: customer.name,
    })
    .from(conversation)
    .innerJoin(customer, eq(customer.id, conversation.customerId))
    .where(and(eq(conversation.organizationId, orgId), ...folderWhere(f)))
    .orderBy(desc(conversation.lastMessageAt))
    .limit(200);
}
export type ConversationListItem = Awaited<ReturnType<typeof listConversations>>[number];

/** Tab counts for the current folder + channel (Toutes / Non lues). */
export async function getTabCounts(orgId: string, f: InboxFilters) {
  const base = folderWhere({ ...f, onglet: "toutes" });
  const [row] = await db
    .select({
      toutes: sql<number>`count(*)`.mapWith(Number),
      nonLues: sql<number>`count(*) filter (where ${conversation.unreadCount} > 0)`.mapWith(Number),
    })
    .from(conversation)
    .where(and(eq(conversation.organizationId, orgId), ...base));
  return row;
}

export async function getConversation(orgId: string, id: string) {
  const [row] = await db
    .select({ conversation, customer })
    .from(conversation)
    .innerJoin(customer, eq(customer.id, conversation.customerId))
    .where(and(eq(conversation.organizationId, orgId), eq(conversation.id, id)))
    .limit(1);
  return row ?? null;
}
export type ConversationDetail = NonNullable<Awaited<ReturnType<typeof getConversation>>>;

export async function getMessages(conversationId: string) {
  return db
    .select({
      id: message.id,
      sender: message.sender,
      text: message.text,
      attachments: message.attachments,
      createdAt: message.createdAt,
    })
    .from(message)
    .where(eq(message.conversationId, conversationId))
    .orderBy(asc(message.createdAt))
    .limit(500);
}
export type ChatMessage = Awaited<ReturnType<typeof getMessages>>[number];

/** Latest order summary sent in the conversation (for "Commande en cours"). */
export function latestOrder(messages: ChatMessage[]) {
  for (let i = messages.length - 1; i >= 0; i--) {
    const a = messages[i].attachments?.find((x): x is Extract<MessageAttachment, { type: "order_summary" }> => x.type === "order_summary");
    if (a) return a;
  }
  return null;
}

/** Opening a conversation marks it read (scoped to the shop). */
export async function markConversationRead(orgId: string, id: string) {
  await db
    .update(conversation)
    .set({ unreadCount: 0 })
    .where(and(eq(conversation.organizationId, orgId), eq(conversation.id, id), gt(conversation.unreadCount, 0)));
}
