"use client";

import { motion } from "motion/react";
import { ease } from "@/lib/motion";

/** Three lines that morph into an X (0.25s). Reduced motion: instant. */
export function MenuGlyph({ open, reduce }: { open: boolean; reduce: boolean }) {
  const t = reduce ? { duration: 0 } : { duration: 0.25, ease };
  const line = "absolute start-0 h-0.5 w-5 rounded-full bg-current";
  return (
    <span aria-hidden="true" className="relative block h-3.5 w-5">
      <motion.span className={`${line} top-0`} animate={open ? { y: 6, rotate: 45 } : { y: 0, rotate: 0 }} transition={t} />
      <motion.span className={`${line} top-1.5`} animate={{ opacity: open ? 0 : 1 }} transition={t} />
      <motion.span className={`${line} top-3`} animate={open ? { y: -6, rotate: -45 } : { y: 0, rotate: 0 }} transition={t} />
    </span>
  );
}
