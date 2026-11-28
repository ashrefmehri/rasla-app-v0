import { Suspense } from "react";
import type { Metadata } from "next";
import { InboxSkeleton } from "@/components/inbox/InboxSkeleton";
import { InboxView } from "@/components/inbox/InboxView";
import { parseFilters } from "@/lib/inbox/filters";

export const metadata: Metadata = { title: "Conversation — Rasla" };

type Props = PageProps<"/app/messages/[conversationId]">;

/** /app/messages/[conversationId]: same inbox with the chat and customer panel open. */
export default function ConversationPage({ params, searchParams }: Props) {
  return (
    <Suspense fallback={<InboxSkeleton withChat />}>
      <Inbox params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function Inbox({ params, searchParams }: Pick<Props, "params" | "searchParams">) {
  const [{ conversationId }, sp] = await Promise.all([params, searchParams]);
  return <InboxView filters={parseFilters(sp)} conversationId={conversationId} />;
}
