import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Sidebar link. Active: teal-100 background, teal-700 text and a 3px bar on the
 * leading edge (start-0, so it flips in RTL). `meta` = optional count or status.
 */
export function NavItem({
  href,
  icon,
  label,
  active,
  meta,
  onNavigate,
}: {
  href: string;
  icon: ReactNode;
  label: string;
  active: boolean;
  meta?: ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-10 cursor-pointer items-center gap-2.5 overflow-hidden rounded-md px-2.5 text-sm [&>svg]:size-4.5 ${
        active
          ? "bg-teal-100 font-semibold text-teal-700 before:absolute before:inset-y-2 before:start-0 before:w-0.75 before:rounded-e-full before:bg-teal-700"
          : "font-medium text-ink-subtle hover:bg-surface hover:text-ink"
      }`}
    >
      {icon}
      <span className="flex-1">{label}</span>
      {meta}
    </Link>
  );
}

export function NavSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="cursor-default px-2.5 pt-4 pb-1 text-[11px] font-semibold tracking-[0.08em] text-ink-muted uppercase select-none first:pt-1">
        {title}
      </span>
      {children}
    </div>
  );
}
