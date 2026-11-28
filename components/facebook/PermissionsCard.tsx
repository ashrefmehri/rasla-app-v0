import { CheckIcon, CrossIcon } from "@/components/layout/icons";

const can = ["Lire et répondre aux messages Messenger de votre page", "Répondre aux commentaires sous vos publications"];
const never = ["Publier sur votre page", "Voir votre profil personnel ou vos conversations privées"];

function Group({ title, items, allowed }: { title: string; items: string[]; allowed: boolean }) {
  return (
    <div className="flex flex-col gap-2.5 lg:gap-[clamp(8px,1.3vh,14px)]">
      <h2 className="text-[13px] font-semibold tracking-[0.06em] text-ink-muted uppercase">{title}</h2>
      <ul className="flex flex-col gap-2.5">
        {items.map((t) => (
          <li key={t} className="flex items-start gap-3 text-[15px] leading-[1.45]">
            <span
              aria-hidden="true"
              className={`flex size-6 shrink-0 items-center justify-center rounded-full ${allowed ? "bg-success-bg text-success" : "bg-bubble text-ink-subtle"}`}
            >
              {allowed ? <CheckIcon size={14} strokeWidth={2.2} /> : <CrossIcon size={14} strokeWidth={2.2} />}
            </span>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** What Rasla can / can never do with the page. */
export function PermissionsCard() {
  return (
    <section
      aria-label="Autorisations demandées"
      className="flex flex-col gap-3.5 rounded-2xl border border-border px-4.5 py-4 sm:px-5 sm:py-4.5"
    >
      <Group title="Rasla pourra" items={can} allowed />
      <span aria-hidden="true" className="h-px bg-border" />
      <Group title="Rasla ne pourra jamais" items={never} allowed={false} />
    </section>
  );
}
