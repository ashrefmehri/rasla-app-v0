import Link from "next/link";
import { inboxHref, tabs, type InboxFilters } from "@/lib/inbox/filters";
import { listTime } from "@/lib/inbox/format";
import type { ConversationListItem } from "@/lib/inbox/queries";
import { CustomerAvatar } from "./Avatar";

function Row({ c, filters, selected }: { c: ConversationListItem; filters: InboxFilters; selected: boolean }) {
  const needsYou = c.status === "needs_you";
  return (
    <li>
      <Link
        href={inboxHref(filters, c.id)}
        aria-current={selected ? "page" : undefined}
        className={`mx-2 flex cursor-pointer gap-3 rounded-xl px-3 py-3 ${selected ? "bg-teal-100" : "hover:bg-surface-alt"}`}
      >
        <CustomerAvatar name={c.customerName} size="list" className={selected ? "bg-surface text-teal-700" : ""} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.75">
          <span className="flex justify-between gap-2">
            <span className={`truncate text-sm ${c.unreadCount > 0 ? "font-bold" : "font-semibold"}`}>{c.customerName}</span>
            <time dateTime={c.lastMessageAt.toISOString()} className="shrink-0 text-xs text-ink-muted">
              {listTime(c.lastMessageAt)}
            </time>
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-[13px] text-ink-subtle">{c.lastMessagePreview}</span>
            {needsYou ? (
              <span className="shrink-0 rounded-full bg-clay-600 px-1.75 py-px text-[11px] font-semibold text-surface">Vous</span>
            ) : c.unreadCount > 0 ? (
              <span className="shrink-0 rounded-full bg-teal-700 px-1.75 py-px text-[11px] font-semibold text-surface tabular-nums">
                <span className="sr-only">Non lus : </span>
                {c.unreadCount}
              </span>
            ) : null}
          </span>
        </span>
      </Link>
    </li>
  );
}

function Group({ title, items, filters, selectedId }: { title: string; items: ConversationListItem[]; filters: InboxFilters; selectedId?: string }) {
  if (items.length === 0) return null;
  return (
    <section aria-label={title}>
      <h2 className="cursor-default px-5 pt-3.5 pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase select-none">
        {title}
      </h2>
      <ul className="flex flex-col gap-0.5">
        {items.map((c) => (
          <Row key={c.id} c={c} filters={filters} selected={c.id === selectedId} />
        ))}
      </ul>
    </section>
  );
}

/** Underline tabs (links, so they survive refresh). */
export function ListTabs({ filters, counts }: { filters: InboxFilters; counts: { toutes: number; nonLues: number } }) {
  const label = (id: (typeof tabs)[number]["id"], base: string) =>
    id === "toutes" ? `${base} (${counts.toutes})` : id === "non-lues" ? `${base} (${counts.nonLues})` : base;
  return (
    <nav aria-label="Filtre" className="flex gap-4 border-b border-border text-[13px]">
      {tabs.map((t) => {
        const active = filters.onglet === t.id;
        return (
          <Link
            key={t.id}
            href={inboxHref({ ...filters, onglet: t.id })}
            aria-current={active ? "page" : undefined}
            className={`-mb-px cursor-pointer border-b-2 py-2.5 ${active ? "border-teal-700 font-semibold text-teal-700" : "border-transparent text-ink-muted hover:text-ink"}`}
          >
            {label(t.id, t.label)}
          </Link>
        );
      })}
    </nav>
  );
}

export function ConversationList({
  items,
  filters,
  selectedId,
}: {
  items: ConversationListItem[];
  filters: InboxFilters;
  selectedId?: string;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-6 py-12 text-center">
        <p className="text-sm font-semibold">Aucune conversation ici</p>
        <p className="text-[13px] text-ink-muted">Les nouveaux messages de vos clients apparaîtront dans ce dossier.</p>
      </div>
    );
  }
  const pinned = items.filter((c) => c.pinned);
  const recent = items.filter((c) => !c.pinned);
  return (
    <div className="flex flex-col pb-4">
      <Group title="Épinglées" items={pinned} filters={filters} selectedId={selectedId} />
      <Group title="Récentes" items={recent} filters={filters} selectedId={selectedId} />
    </div>
  );
}
