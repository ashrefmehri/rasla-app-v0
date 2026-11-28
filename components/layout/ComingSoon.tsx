/** Placeholder body for /app pages not built yet. */
export function ComingSoon({ text = "Cette page arrive bientôt." }: { text?: string }) {
  return (
    <section className="flex flex-col items-start gap-2 rounded-lg border border-dashed border-border-strong bg-surface-alt p-6">
      <span className="cursor-default rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-semibold text-teal-700 select-none">
        Bientôt disponible
      </span>
      <p className="text-ink-muted">{text}</p>
    </section>
  );
}
