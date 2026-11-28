"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { signOutAction } from "@/lib/actions/auth";
import { LogoutIcon, SettingsIcon } from "./icons";

/** Avatar button with a small menu: Paramètres, Se déconnecter. Escape / outside click close it. */
export function UserMenu({
  initials,
  name,
  email,
  placement = "header",
}: {
  initials: string;
  name: string;
  email: string;
  /** header: opens below, aligned to the end. rail: opens to the side, from the bottom. */
  placement?: "header" | "rail";
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const itemCls =
    "flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-md px-3 text-start text-sm text-ink hover:bg-surface-alt";

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`Compte : ${name || email}`}
        className="flex size-10 cursor-pointer items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-700 hover:bg-teal-200"
      >
        {initials}
      </button>
      {open && (
        <div
          id={menuId}
          className={`absolute z-30 w-64 rounded-lg border border-border bg-surface p-1.5 shadow-popover ${
            placement === "rail" ? "start-full bottom-0 ms-2" : "end-0 top-full mt-2"
          }`}
        >
          <div className="border-b border-border px-3 pt-2 pb-2.5">
            {name && <p className="truncate text-sm font-semibold">{name}</p>}
            <p className="truncate text-[13px] text-ink-muted">{email}</p>
          </div>
          <ul className="flex flex-col pt-1.5">
            <li>
              <Link href="/app/parametres" onClick={() => setOpen(false)} className={itemCls}>
                <SettingsIcon size={18} className="text-ink-muted" />
                Paramètres
              </Link>
            </li>
            <li>
              <form action={signOutAction}>
                <button type="submit" className={itemCls}>
                  <LogoutIcon className="text-ink-muted" />
                  Se déconnecter
                </button>
              </form>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
