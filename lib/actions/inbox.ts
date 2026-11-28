"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { conversation, message } from "@/db/schema";
import { getAppContext } from "@/lib/app-context";

/** Ensures the conversation belongs to the signed-in user's shop. */
async function ownConversation(conversationId: string) {
  const { shop } = await getAppContext();
  const [row] = await db
    .select({ id: conversation.id })
    .from(conversation)
    .where(and(eq(conversation.id, conversationId), eq(conversation.organizationId, shop.id)))
    .limit(1);
  return row ? shop.id : null;
}

/**
 * Saves a seller message. The seller takes over: status "you", assistant paused.
 * TODO(messenger, step 3): send through the Send API with the page token, store the returned mid.
 */
export async function sendSellerMessage(conversationId: string, text: string): Promise<{ error?: string }> {
  const body = text.trim();
  if (!body) return { error: "Écrivez un message." };
  if (body.length > 2000) return { error: "Message trop long (2 000 caractères maximum)." };
  const orgId = await ownConversation(conversationId);
  if (!orgId) return { error: "Conversation introuvable." };

  const now = new Date();
  await db.transaction(async (tx) => {
    await tx.insert(message).values({ id: crypto.randomUUID(), conversationId, sender: "seller", text: body, createdAt: now });
    await tx
      .update(conversation)
      .set({ status: "you", assistantActive: false, lastMessageAt: now, lastMessagePreview: `Vous : ${body}`.slice(0, 140) })
      .where(and(eq(conversation.id, conversationId), eq(conversation.organizationId, orgId)));
  });
  revalidatePath("/app/messages", "layout");
  return {};
}

/** "Assistant actif" switch. */
export async function setAssistantActive(conversationId: string, active: boolean): Promise<{ error?: string }> {
  const orgId = await ownConversation(conversationId);
  if (!orgId) return { error: "Conversation introuvable." };
  await db
    .update(conversation)
    .set(active ? { assistantActive: true, status: "ai" } : { assistantActive: false })
    .where(and(eq(conversation.id, conversationId), eq(conversation.organizationId, orgId)));
  revalidatePath("/app/messages", "layout");
  return {};
}
