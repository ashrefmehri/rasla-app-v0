import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronBackIcon, MoreIcon, PhoneIcon, SearchIcon } from "@/components/layout/icons";
import { getAppContext } from "@/lib/app-context";
import { inboxHref, type FolderId, type InboxFilters } from "@/lib/inbox/filters";
import {
  getConversation,
  getFolderCounts,
  getMessages,
  getTabCounts,
  latestOrder,
  listConversations,
  markConversationRead,
} from "@/lib/inbox/queries";
import { CustomerAvatar } from "./Avatar";
import { AssistantSwitch, ChatScroller, Composer } from "./ChatClient";
import { ChatMessages } from "./ChatMessages";
import { ConversationList, ListTabs } from "./ConversationList";
import { CustomerPanel } from "./CustomerPanel";
import { CustomerSheet } from "./CustomerSheet";
import { ChannelSelect, FolderSelect } from "./FilterSelects";
import { FolderNav } from "./FolderNav";

const iconBtn = "flex size-10 cursor-pointer items-center justify-center rounded-md text-ink-subtle hover:bg-surface-alt";

/**
 * The whole inbox for one request: folders · list · chat · customer panel.
 * Server component (session + DB, scoped to the shop). Interactions are small client islands.
 * Mobile: list (no selection) or chat (selection) + customer sheet; folders become a dropdown.
 */
export async function InboxView({ filters, conversationId }: { filters: InboxFilters; conversationId?: string }) {
  const { shop } = await getAppContext();

  // Opening a conversation marks it read before the list and counts are read.
  if (conversationId) await markConversationRead(shop.id, conversationId);

  const [counts, tabCounts, items, detail] = await Promise.all([
    getFolderCounts(shop.id),
    getTabCounts(shop.id, filters),
    listConversations(shop.id, filters),
    conversationId ? getConversation(shop.id, conversationId) : Promise.resolve(null),
  ]);
  if (conversationId && !detail) notFound();
  const messages = detail ? await getMessages(detail.conversation.id) : [];
  const order = latestOrder(messages);

  const folderCounts: Record<FolderId, number> = {
    besoin: counts.besoin,
    ia: counts.ia,
    vous: counts.vous,
    ouvertes: counts.ouvertes,
    commande: counts.commande,
    terminees: counts.terminees,
  };

  const viaComment = detail?.customer.sourceLabel?.startsWith("Commentaire");
  const channelLine = detail
    ? detail.conversation.channel === "comment"
      ? "Commentaire Facebook"
      : `Messenger${viaComment ? " · via un commentaire" : ""}`
    : "";

  return (
    <div data-inbox className="flex h-[calc(100dvh-4rem)] min-h-0 bg-surface lg:h-dvh">
      {/* Folders (desktop) */}
      <aside className="hidden w-57.5 shrink-0 flex-col overflow-y-auto border-e border-border px-3.5 py-4.5 lg:flex">
        <FolderNav filters={filters} counts={counts} />
      </aside>

      {/* Conversation list */}
      <section
        aria-label="Liste des conversations"
        className={`min-h-0 w-full shrink-0 flex-col border-border lg:w-77.5 lg:border-e ${detail ? "hidden lg:flex" : "flex"}`}
      >
        <div className="flex flex-col gap-2.5 px-4 pt-4">
          <h1 className="text-xl font-semibold tracking-[-0.02em] lg:hidden">Messages</h1>
          <FolderSelect filters={filters} counts={folderCounts} />
          <ChannelSelect filters={filters} />
          <ListTabs filters={filters} counts={tabCounts} />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ConversationList items={items} filters={filters} selectedId={detail?.conversation.id} />
        </div>
      </section>

      {/* Chat */}
      {detail ? (
        <section aria-label={`Conversation avec ${detail.customer.name}`} className="flex min-h-0 min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-2 border-b border-border px-2 py-2.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-2.5">
              <Link href={inboxHref(filters)} aria-label="Retour aux conversations" className={`${iconBtn} lg:hidden`}>
                <ChevronBackIcon />
              </Link>
              <CustomerAvatar name={detail.customer.name} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[15px] font-semibold">{detail.customer.name}</span>
                <span className="truncate text-xs text-ink-muted">{channelLine}</span>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <AssistantSwitch
                key={`${detail.conversation.id}-${detail.conversation.assistantActive}`}
                conversationId={detail.conversation.id}
                active={detail.conversation.assistantActive}
              />
              {/* TODO(inbox): call, search in conversation, more options. */}
              <button type="button" aria-label="Appeler" className={`${iconBtn} max-sm:hidden`}>
                <PhoneIcon />
              </button>
              <button type="button" aria-label="Rechercher dans la conversation" className={`${iconBtn} max-sm:hidden`}>
                <SearchIcon />
              </button>
              <CustomerSheet>
                <CustomerPanel detail={detail} order={order} />
              </CustomerSheet>
              <button type="button" aria-label="Plus d'options" className={iconBtn}>
                <MoreIcon />
              </button>
            </div>
          </header>

          <ChatScroller key={detail.conversation.id} count={messages.length}>
            <ChatMessages messages={messages} customerName={detail.customer.name} />
          </ChatScroller>

          <Composer key={detail.conversation.id} conversationId={detail.conversation.id} />
        </section>
      ) : (
        <section aria-label="Conversation" className="hidden min-w-0 flex-1 items-center justify-center p-8 text-center lg:flex">
          <div className="flex max-w-xs flex-col gap-1.5">
            <p className="text-sm font-semibold">Choisissez une conversation</p>
            <p className="text-[13px] text-ink-muted">Les messages s&apos;affichent ici, avec la fiche du client.</p>
          </div>
        </section>
      )}

      {/* Customer panel (xl+) */}
      {detail && (
        <aside aria-label="Fiche client" className="hidden w-72.5 shrink-0 overflow-y-auto border-s border-border xl:block">
          <CustomerPanel detail={detail} order={order} />
        </aside>
      )}
    </div>
  );
}
