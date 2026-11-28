import { initials } from "@/lib/format";

const tones = ["bg-teal-100 text-teal-700", "bg-peach-100 text-peach-800", "bg-surface-alt text-ink-subtle"];

/** Stable color per name, so a customer keeps the same avatar everywhere. */
function toneFor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return tones[h % tones.length];
}

const sizes = { sm: "size-7.5 text-[11px]", md: "size-8.5 text-[13px]", list: "size-9.5 text-[13px]", lg: "size-12 text-base" };

/** Customer initials avatar (decorative: the name is always next to it). */
export function CustomerAvatar({
  name,
  size = "md",
  className = "",
}: {
  name: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 cursor-default items-center justify-center rounded-full font-semibold select-none ${sizes[size]} ${className || toneFor(name)}`}
    >
      {initials(name)}
    </span>
  );
}
