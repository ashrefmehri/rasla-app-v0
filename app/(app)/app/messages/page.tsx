import { Suspense } from "react";
import type { Metadata } from "next";
import { InboxSkeleton } from "@/components/inbox/InboxSkeleton";
import { InboxView } from "@/components/inbox/InboxView";
import { parseFilters } from "@/lib/inbox/filters";

export const metadata: Metadata = { title: "Messages — Rasla" };

/** /app/messages: folders + list (no conversation selected). Filters come from the URL. */
export default function MessagesPage({ searchParams }: PageProps<"/app/messages">) {
  return (
    <Suspense fallback={<InboxSkeleton />}>
      <Inbox searchParams={searchParams} />
    </Suspense>
  );
}

async function Inbox({ searchParams }: { searchParams: PageProps<"/app/messages">["searchParams"] }) {
  return <InboxView filters={parseFilters(await searchParams)} />;
}
