"use client";

import { useRouter } from "next/navigation";
import { ChevronDownIcon } from "@/components/layout/icons";
import { channels, folders, inboxHref, type ChannelId, type FolderId, type InboxFilters } from "@/lib/inbox/filters";

const selectCls =
  "min-h-10 w-full cursor-pointer appearance-none rounded-md border border-border-strong bg-surface ps-3 pe-9 text-sm text-ink focus:border-teal-700";

function Chevron() {
  return <ChevronDownIcon className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-ink-muted" />;
}

/** Channel dropdown above the list (all screens). Updates ?canal=. */
export function ChannelSelect({ filters }: { filters: InboxFilters }) {
  const router = useRouter();
  return (
    <div className="relative">
      <select
        aria-label="Canal"
        value={filters.canal ?? ""}
        onChange={(e) => router.push(inboxHref({ ...filters, canal: (e.target.value || null) as ChannelId | null }))}
        className={selectCls}
      >
        <option value="">Tous les canaux</option>
        {channels.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </select>
      <Chevron />
    </div>
  );
}

/** Mobile: folders as a dropdown above the list. */
export function FolderSelect({ filters, counts }: { filters: InboxFilters; counts: Record<FolderId, number> }) {
  const router = useRouter();
  return (
    <div className="relative lg:hidden">
      <select
        aria-label="Dossier"
        value={filters.dossier}
        onChange={(e) => router.push(inboxHref({ ...filters, dossier: e.target.value as FolderId, onglet: "toutes" }))}
        className={selectCls}
      >
        {folders.map((f) => (
          <option key={f.id} value={f.id}>
            {f.label} ({counts[f.id]})
          </option>
        ))}
      </select>
      <Chevron />
    </div>
  );
}
