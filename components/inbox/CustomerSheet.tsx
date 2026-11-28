"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CrossIcon, UserIcon } from "@/components/layout/icons";
import { ease } from "@/lib/motion";

/**
 * Below xl: the customer panel as a slide-over sheet from the end side.
 * Escape / backdrop close it; focus moves in and back to the trigger.
 */
export function CustomerSheet({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const reduce = !!useReducedMotion();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: globalThis.KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const xl = window.matchMedia("(min-width: 1280px)");
    const onXl = (e: MediaQueryListEvent) => e.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    xl.addEventListener("change", onXl);
    return () => {
      window.removeEventListener("keydown", onKey);
      xl.removeEventListener("change", onXl);
    };
  }, [open]);

  useEffect(() => {
    if (open) panelRef.current?.querySelector<HTMLElement>("button")?.focus();
    else if (wasOpen.current) triggerRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  const rtl = typeof document !== "undefined" && document.documentElement.dir === "rtl";
  const from = rtl ? "-100%" : "100%";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Fiche client"
        aria-expanded={open}
        aria-controls="customer-sheet"
        className="flex size-10 cursor-pointer items-center justify-center rounded-md text-ink-subtle hover:bg-surface-alt xl:hidden"
      >
        <UserIcon size={18} />
      </button>
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="backdrop"
              aria-hidden="true"
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-40 bg-ink/30 xl:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: reduce ? 0 : 0.25 } }}
              exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.2 } }}
            />
            <motion.div
              key="sheet"
              ref={panelRef}
              id="customer-sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Fiche client"
              className="fixed inset-y-0 end-0 z-50 flex w-[min(92vw,22rem)] flex-col overflow-y-auto bg-surface shadow-popover xl:hidden"
              initial={reduce ? { opacity: 0 } : { x: from }}
              animate={reduce ? { opacity: 1 } : { x: 0, transition: { duration: 0.3, ease } }}
              exit={reduce ? { opacity: 0 } : { x: from, transition: { duration: 0.2, ease } }}
            >
              <div className="flex justify-end px-3 pt-3">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fermer la fiche client"
                  className="flex size-10 cursor-pointer items-center justify-center rounded-md text-ink-subtle hover:bg-surface-alt"
                >
                  <CrossIcon />
                </button>
              </div>
              {children}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
