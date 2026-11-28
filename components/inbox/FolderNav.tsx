import Link from "next/link";
import type { ReactNode } from "react";
import { CheckIcon, CommentIcon, ListIcon, MessagesIcon, OrdersIcon, SparkleIcon, UserIcon, WhatsAppIcon } from "@/components/layout/icons";
import { inboxHref, type FolderId, type InboxFilters } from "@/lib/inbox/filters";
import type { FolderCounts } from "@/lib/inbox/queries";
import { InboxSearch } from "./InboxSearch";

function Row({
  href,
  active,
  icon,
  label,
  count,
}: {
  href: string;
  active: boolean;
  icon: ReactNode;
  label: string;
  count: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={`flex min-h-10 cursor-pointer items-center gap-2.5 rounded-md px-2.5 text-sm ${
        active ? "bg-teal-100 font-semibold text-teal-700" : "text-ink hover:bg-surface-alt"
      }`}
    >
      {icon}
      <span className="flex-1 truncate">{label}</span>
      {count}
    </Link>
  );
}

const Count = ({ n }: { n: number }) => <span className="text-xs text-ink-muted tabular-nums">{n}</span>;

function Section({ title }: { title: string }) {
  return (
    <span className="cursor-default px-2.5 pt-4 pb-1 text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase select-none">
      {title}
    </span>
  );
}

/** Desktop folders column. Counts come from the DB; selection lives in the URL. */
export function FolderNav({ filters, counts }: { filters: InboxFilters; counts: FolderCounts }) {
  const folder = (id: FolderId) => inboxHref({ dossier: id, canal: filters.canal });
  const isFolder = (id: FolderId) => filters.dossier === id && filters.onglet !== "archivees";

  return (
    <nav aria-label="Dossiers" className="flex flex-col gap-0.5">
      <h1 className="px-2 pb-3 text-xl font-semibold tracking-[-0.02em]">Messages</h1>
      <InboxSearch />

      <Row
        href={folder("besoin")}
        active={isFolder("besoin")}
        icon={<span aria-hidden="true" className="mx-1 size-2 rounded-full bg-clay-600" />}
        label="Besoin de vous"
        count={
          counts.besoin > 0 ? (
            <span className="rounded-full bg-clay-600 px-1.75 py-px text-xs font-semibold text-surface tabular-nums">
              {counts.besoin}
            </span>
          ) : (
            <Count n={0} />
          )
        }
      />
      <Row href={folder("ia")} active={isFolder("ia")} icon={<SparkleIcon size={16} />} label="L'IA répond" count={<Count n={counts.ia} />} />
      <Row href={folder("vous")} active={isFolder("vous")} icon={<UserIcon />} label="Vous" count={<Count n={counts.vous} />} />
      <Row href={folder("ouvertes")} active={isFolder("ouvertes")} icon={<ListIcon />} label="Toutes ouvertes" count={<Count n={counts.ouvertes} />} />

      <Section title="Canaux" />
      <Row
        href={inboxHref({ dossier: filters.dossier, canal: filters.canal === "messenger" ? null : "messenger" })}
        active={filters.canal === "messenger"}
        icon={<MessagesIcon size={16} />}
        label="Messenger"
        count={<Count n={counts.messenger} />}
      />
      <Row
        href={inboxHref({ dossier: filters.dossier, canal: filters.canal === "comment" ? null : "comment" })}
        active={filters.canal === "comment"}
        icon={<CommentIcon />}
        label="Commentaires"
        count={<Count n={counts.comment} />}
      />
      <span aria-disabled="true" className="flex min-h-10 cursor-default items-center gap-2.5 px-2.5 text-sm text-ink-muted select-none">
        <WhatsAppIcon />
        <span className="flex-1">WhatsApp</span>
        <span className="rounded-sm border border-border-strong px-1.5 py-px text-[11px]">Bientôt</span>
      </span>

      <Section title="Autres" />
      <Row href={folder("commande")} active={isFolder("commande")} icon={<OrdersIcon size={16} />} label="Commande créée" count={<Count n={counts.commande} />} />
      <Row href={folder("terminees")} active={isFolder("terminees")} icon={<CheckIcon size={16} />} label="Terminées" count={<Count n={counts.terminees} />} />
    </nav>
  );
}
