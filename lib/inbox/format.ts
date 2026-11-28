/** Dates in the shop's time zone (Tunisia), so server and client agree. */
const TZ = "Africa/Tunis";

const dayKey = new Intl.DateTimeFormat("fr-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });
const time = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const shortDate = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "numeric", month: "short" });
const longDay = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "numeric", month: "long" });
const full = new Intl.DateTimeFormat("fr-FR", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });

const dayOffset = (d: Date, now: Date) =>
  Math.round((Date.parse(dayKey.format(now)) - Date.parse(dayKey.format(d))) / 86_400_000);

/** List time: "10:43" today, "Hier", else "16 nov." */
export function listTime(d: Date, now = new Date()) {
  const off = dayOffset(d, now);
  if (off === 0) return time.format(d);
  if (off === 1) return "Hier";
  return shortDate.format(d);
}

export const messageTime = (d: Date) => time.format(d);

/** Date chip in the chat: "Aujourd'hui", "Hier", "16 novembre". */
export function dayChip(d: Date, now = new Date()) {
  const off = dayOffset(d, now);
  if (off === 0) return "Aujourd'hui";
  if (off === 1) return "Hier";
  return longDay.format(d);
}

export const sameDay = (a: Date, b: Date) => dayKey.format(a) === dayKey.format(b);

/** "16 nov. 2026, 10:40" */
export const fullDateTime = (d: Date) => `${full.format(d)}, ${time.format(d)}`;

/** Text may be Arabic script: render it with lang="ar" dir="rtl". */
export const isArabicScript = (s: string) => /[؀-ۿ]/.test(s);

export const formatDT = (n: number) => `${n} DT`;
