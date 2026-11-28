"use client";

import { useEffect, useRef } from "react";
import { SearchIcon } from "@/components/layout/icons";

/** Search box, UI only for now. ⌘K / Ctrl+K focuses it (on this page it takes over the sidebar shortcut). */
export function InboxSearch() {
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
    <label className="mb-3 flex min-h-10 items-center gap-2 rounded-md border border-border px-2.5 focus-within:border-teal-700">
      <SearchIcon size={16} className="text-ink-muted" />
      {/* TODO(inbox): search customers and messages. */}
      <input
        ref={ref}
        type="search"
        placeholder="Rechercher"
        aria-label="Rechercher dans les messages"
        className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-muted"
      />
      <kbd className="cursor-default rounded-sm border border-border-strong px-1.25 py-px font-sans text-[11px] text-ink-muted select-none">
        ⌘K
      </kbd>
    </label>
  );
}
