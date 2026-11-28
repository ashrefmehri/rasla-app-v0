import { Suspense } from "react";
import { getAppContext } from "@/lib/app-context";
import { initials } from "@/lib/format";
import { Skeleton } from "@/components/ui/Skeleton";

/*
 * Session/DB-dependent parts of the sidebar. Each streams in behind its own
 * <Suspense> with a same-size skeleton, so the static shell renders instantly.
 * getAppContext does the real session check (and redirects) — never cached across users.
 */

/* ---------- Shop card ---------- */

async function ShopCardData() {
  const { shop } = await getAppContext();
  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-border bg-surface p-3">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 cursor-default items-center justify-center rounded-md bg-peach-100 font-bold text-peach-800 select-none"
      >
        {initials(shop.name)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-semibold">{shop.name}</span>
        {/* One line: dot pinned, text truncates (full label in title) instead of wrapping. */}
        <span
          title={shop.facebookConnected ? "Page Facebook connectée" : "Page non connectée"}
          className={`flex min-w-0 items-center gap-1.5 text-xs whitespace-nowrap ${shop.facebookConnected ? "text-success" : "text-warning"}`}
        >
          <span aria-hidden="true" className="size-1.75 shrink-0 rounded-full bg-current" />
          <span className="truncate">{shop.facebookConnected ? "Page Facebook connectée" : "Page non connectée"}</span>
        </span>
      </div>
    </div>
  );
}

function ShopCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center gap-2.5 rounded-lg border border-border bg-surface p-3">
      <Skeleton className="size-10 rounded-md" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3 w-32" />
      </div>
    </div>
  );
}

export function ShopCardSlot() {
  return (
    <Suspense fallback={<ShopCardSkeleton />}>
      <ShopCardData />
    </Suspense>
  );
}

/* ---------- Assistant status ---------- */

async function AssistantStatusData() {
  const { shop } = await getAppContext();
  const active = shop.assistantActive;
  return (
    <span className="flex items-center gap-1.5 text-xs font-medium text-ink-muted">
      <span
        aria-hidden="true"
        className={`size-2 rounded-full ${active ? "bg-success" : "border-[1.5px] border-control-border"}`}
      />
      {active ? "Actif" : "Inactif"}
    </span>
  );
}

export function AssistantStatusSlot() {
  return (
    <Suspense fallback={<Skeleton className="h-3 w-12" />}>
      <AssistantStatusData />
    </Suspense>
  );
}
