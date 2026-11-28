"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { MenuGlyph } from "@/components/motion/MenuGlyph";
import { Logo } from "@/components/landing/Logo";
import { ease } from "@/lib/motion";
import {
  HelpIcon,
  HomeIcon,
  LinkIcon,
  MessagesIcon,
  OrdersIcon,
  ProductsIcon,
  SearchIcon,
  SettingsIcon,
  SparkleIcon,
} from "./icons";
import { NavItem, NavSection } from "./NavItem";

/**
 * The sidebar structure and links are static (instant shell). Anything that reads
 * the session or the database comes in as server-rendered slots wrapped in
 * <Suspense> by the layout (see SidebarSlots.tsx).
 */
export type SidebarProps = {
  /** Shop card (initials, name, Facebook status). */
  shopCard: ReactNode;
  /** "Actif" / "Inactif" next to Assistant IA. */
  assistantStatus: ReactNode;
  /** Optional counts; hidden when undefined (no data yet). */
  counts?: { messages?: number; orders?: number; products?: number };
  /** Avatar menu shown at the bottom of the icon rail (pages without a PageHeader, like the inbox). */
  userMenu?: ReactNode;
};

/** Pages where the sidebar collapses to the 72px icon rail (desktop). */
const RAIL_PATHS = ["/app/messages"];

const railItems = [
  { href: "/app", label: "Accueil", icon: <HomeIcon /> },
  { href: "/app/messages", label: "Messages", icon: <MessagesIcon /> },
  { href: "/app/commandes", label: "Commandes", icon: <OrdersIcon /> },
  { href: "/app/produits", label: "Produits", icon: <ProductsIcon /> },
  { href: "/app/assistant", label: "Assistant IA", icon: <SparkleIcon /> },
];

function RailLink({ href, label, icon, active }: { href: string; label: string; icon: ReactNode; active: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      aria-current={active ? "page" : undefined}
      className={`group relative flex size-11 cursor-pointer items-center justify-center rounded-md ${
        active ? "bg-teal-100 text-teal-700" : "text-ink-subtle hover:bg-surface hover:text-ink"
      }`}
    >
      {icon}
      {/* Tooltip (the accessible name is the aria-label). */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute start-full top-1/2 z-30 ms-2 -translate-y-1/2 rounded-sm bg-ink px-2 py-1 text-xs font-medium whitespace-nowrap text-surface opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
      >
        {label}
      </span>
    </Link>
  );
}

/** 72px icon rail (desktop), used on the inbox so the conversation gets the room. */
function SidebarRail({ userMenu }: { userMenu?: ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href));
  return (
    <nav
      aria-label="Menu principal"
      className="sticky top-0 hidden h-dvh w-18 shrink-0 flex-col items-center gap-2 border-e border-border bg-surface-alt py-4 lg:flex"
    >
      <Link href="/app" aria-label="Rasla, accueil" className="mb-3 cursor-pointer">
        <Image src="/brand/mark-teal.png" alt="" width={32} height={32} draggable={false} className="pointer-events-none select-none" />
      </Link>
      {railItems.map((i) => (
        <RailLink key={i.href} {...i} active={isActive(i.href)} />
      ))}
      <div className="mt-auto flex flex-col items-center gap-2">
        <RailLink href="/app/parametres" label="Paramètres" icon={<SettingsIcon />} active={isActive("/app/parametres")} />
        {userMenu}
      </div>
    </nav>
  );
}

function Count({ value }: { value?: number }) {
  if (value === undefined) return null;
  return <span className="text-xs font-medium text-ink-muted">{value}</span>;
}

/** Search field, UI only for now. ⌘K / Ctrl+K focuses it. */
function SidebarSearch() {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <label className="mb-3.5 flex min-h-control items-center gap-2.5 rounded-md border border-border bg-surface px-3 focus-within:border-teal-700">
      <SearchIcon className="text-ink-muted" />
      {/* TODO(search): search messages, orders and products. */}
      <input
        ref={ref}
        type="search"
        placeholder="Rechercher"
        aria-label="Rechercher"
        className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-muted"
      />
      <kbd className="cursor-default rounded-sm border border-border-strong px-1.5 py-0.5 font-sans text-xs font-medium text-ink-muted select-none">
        ⌘K
      </kbd>
    </label>
  );
}

function SidebarNav({
  assistantStatus,
  counts,
  onNavigate,
}: Pick<SidebarProps, "assistantStatus" | "counts"> & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href));
  const item = (href: string, label: string, icon: ReactNode, meta?: ReactNode) => (
    <NavItem href={href} label={label} icon={icon} meta={meta} active={isActive(href)} onNavigate={onNavigate} />
  );
  return (
    <>
      <NavSection title="Menu">
        {item("/app", "Accueil", <HomeIcon />)}
        {item("/app/messages", "Messages", <MessagesIcon />, <Count value={counts?.messages} />)}
        {item("/app/commandes", "Commandes", <OrdersIcon />, <Count value={counts?.orders} />)}
        {item("/app/produits", "Produits", <ProductsIcon />, <Count value={counts?.products} />)}
      </NavSection>
      <NavSection title="Assistant">
        {item("/app/assistant", "Assistant IA", <SparkleIcon />, assistantStatus)}
      </NavSection>
      <NavSection title="Compte">
        {item("/app/connexions", "Connexions", <LinkIcon />)}
        {item("/app/parametres", "Paramètres", <SettingsIcon />)}
        {item("/app/aide", "Aide", <HelpIcon />)}
      </NavSection>
    </>
  );
}

function SidebarBody(props: SidebarProps & { onNavigate?: () => void }) {
  return (
    <>
      <SidebarSearch />
      <nav aria-label="Menu principal" className="flex flex-col">
        <SidebarNav assistantStatus={props.assistantStatus} counts={props.counts} onNavigate={props.onNavigate} />
      </nav>
      <div className="mt-auto pt-5">{props.shopCard}</div>
    </>
  );
}

/**
 * Desktop (lg+): fixed sidebar. Mobile: top bar + drawer from the start side
 * (backdrop fade, panel slide, Escape closes, focus moves in and back).
 */
export function Sidebar(props: SidebarProps) {
  const [open, setOpen] = useState(false);
  const reduce = !!useReducedMotion();
  const pathname = usePathname();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);
  const [rtl, setRtl] = useState(false);

  // Close the drawer after navigating.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const lg = window.matchMedia("(min-width: 1024px)");
    const onLg = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    lg.addEventListener("change", onLg);
    return () => {
      html.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
      lg.removeEventListener("change", onLg);
    };
  }, [open]);

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>("a, input, button")?.focus();
    else if (wasOpen.current) buttonRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const toggle = () => {
    setRtl(document.documentElement.dir === "rtl");
    setOpen((o) => !o);
  };

  const from = rtl ? "100%" : "-100%";
  const t = reduce ? { duration: 0 } : undefined;

  return (
    <>
      {/* Desktop: full sidebar, or the icon rail on the inbox */}
      {RAIL_PATHS.some((p) => pathname.startsWith(p)) ? (
        <SidebarRail userMenu={props.userMenu} />
      ) : (
        <aside className="sticky top-0 hidden h-dvh w-sidebar shrink-0 flex-col overflow-y-auto border-e border-border bg-surface-alt px-4 py-5 lg:flex">
          <Link href="/app" aria-label="Rasla, accueil" className="mb-4 cursor-pointer px-2 pt-1">
            <Logo />
          </Link>
          <SidebarBody {...props} />
        </aside>
      )}

      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-surface px-4 lg:hidden">
        <Link href="/app" aria-label="Rasla, accueil" className="cursor-pointer">
          <Logo />
        </Link>
        <button
          ref={buttonRef}
          type="button"
          onClick={toggle}
          aria-expanded={open}
          aria-controls="app-drawer"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-teal-100"
        >
          <MenuGlyph open={open} reduce={reduce} />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-ink/30 lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: t ?? { duration: 0.3 } }}
              exit={{ opacity: 0, transition: t ?? { duration: 0.2 } }}
            />
            <motion.div
              key="drawer"
              ref={panelRef}
              id="app-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 start-0 z-50 flex w-[min(88vw,var(--spacing-sidebar))] flex-col overflow-y-auto bg-surface-alt px-4 py-5 shadow-popover lg:hidden"
              initial={reduce ? { opacity: 0 } : { x: from }}
              animate={reduce ? { opacity: 1 } : { x: 0, transition: { duration: 0.3, ease } }}
              exit={reduce ? { opacity: 0 } : { x: from, transition: { duration: 0.2, ease } }}
              transition={t}
            >
              <div className="mb-4 flex items-center justify-between px-2">
                <Logo />
              </div>
              <SidebarBody {...props} onNavigate={() => setOpen(false)} />
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
