import type { ReactNode } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { UserMenuSlot } from "@/components/layout/PageHeader";
import { AssistantStatusSlot, ShopCardSlot } from "@/components/layout/SidebarSlots";

/**
 * Dashboard shell for every /app page. No Lenis here.
 *
 * Static and instant: no session read at the top level (Cache Components).
 * - proxy.ts: optimistic redirect to /connexion when there's no session cookie.
 * - Real check: every streamed piece (sidebar slots, page content, avatar) calls
 *   getAppContext(), which verifies the session with Better Auth and redirects
 *   (→ /connexion, or → /bienvenue/boutique without a shop). Cached per request only.
 */
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface lg:flex-row">
      <Sidebar shopCard={<ShopCardSlot />} assistantStatus={<AssistantStatusSlot />} userMenu={<UserMenuSlot placement="rail" />} />
      {/* Full-bleed pages (the inbox) mark themselves with data-inbox: no padding there. */}
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 pt-5 pb-12 has-data-inbox:gap-0 has-data-inbox:p-0 sm:px-8 sm:pt-6 has-data-inbox:sm:p-0">
        {children}
      </main>
    </div>
  );
}
