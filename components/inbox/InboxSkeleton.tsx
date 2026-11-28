import { Skeleton } from "@/components/ui/Skeleton";

/** Same columns as InboxView while the session and data load (no layout shift). */
export function InboxSkeleton({ withChat = false }: { withChat?: boolean }) {
  const rows = Array.from({ length: 6 });
  return (
    <div data-inbox aria-busy="true" className="flex h-[calc(100dvh-4rem)] min-h-0 bg-surface lg:h-dvh">
      <aside className="hidden w-57.5 shrink-0 flex-col gap-2 border-e border-border px-3.5 py-4.5 lg:flex">
        <span className="px-2 pb-3 text-xl font-semibold tracking-[-0.02em]">Messages</span>
        <Skeleton className="mb-3 h-10 w-full rounded-md" />
        {rows.map((_, i) => (
          <Skeleton key={i} className="h-7 w-full rounded-md" />
        ))}
      </aside>
      <section className={`w-full shrink-0 flex-col gap-3 border-border p-4 lg:w-77.5 lg:border-e ${withChat ? "hidden lg:flex" : "flex"}`}>
        <Skeleton className="h-10 w-full rounded-md" />
        <Skeleton className="h-8 w-2/3" />
        {rows.map((_, i) => (
          <div key={i} className="flex gap-3 py-2">
            <Skeleton className="size-9.5 rounded-full" />
            <div className="flex flex-1 flex-col gap-1.5">
              <Skeleton className="h-3.5 w-1/2" />
              <Skeleton className="h-3 w-4/5" />
            </div>
          </div>
        ))}
      </section>
      <section className={`min-w-0 flex-1 flex-col ${withChat ? "flex" : "hidden lg:flex"}`}>
        <div className="flex items-center gap-2.5 border-b border-border px-5 py-3.5">
          <Skeleton className="size-8.5 rounded-full" />
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="flex flex-1 flex-col gap-5 p-6">
          <Skeleton className="h-12 w-2/3 rounded-[14px]" />
          <Skeleton className="h-16 w-1/2 self-end rounded-[14px]" />
          <Skeleton className="h-12 w-3/5 rounded-[14px]" />
        </div>
        <Skeleton className="mx-5 mb-5 h-24 rounded-[14px]" />
      </section>
    </div>
  );
}
