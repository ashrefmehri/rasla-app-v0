/** "Achref Mehri" → "AM", "Ma Boutique" → "MB", "rasla" → "RA". */
export function initials(name: string | null | undefined, fallback = "?"): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback;
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

/** First word of a name, or "" when unknown. */
export function firstName(name: string | null | undefined): string {
  return (name ?? "").trim().split(/\s+/)[0] ?? "";
}

/** "+21620123456" → "20 123 456" (display only; stored as E.164). */
export function formatPhone(e164: string | null | undefined): string {
  const d = (e164 ?? "").replace(/^\+216/, "").replace(/\D/g, "");
  if (d.length !== 8) return e164 ?? "";
  return `${d.slice(0, 2)} ${d.slice(2, 5)} ${d.slice(5)}`;
}
