import type { ReactNode } from "react";
import { ChevronDownIcon, MoreHorizontalIcon, OrdersIcon, PencilIcon, PhoneIcon } from "@/components/layout/icons";
import { Badge } from "@/components/ui/Badge";
import type { MessageAttachment } from "@/db/schema";
import { formatPhone } from "@/lib/format";
import { languageLabels } from "@/lib/inbox/filters";
import { formatDT, fullDateTime } from "@/lib/inbox/format";
import type { ConversationDetail } from "@/lib/inbox/queries";
import { CustomerAvatar } from "./Avatar";

function QuickAction({ icon, label }: { icon: ReactNode; label: string }) {
  return (
    // TODO(inbox): create order, add note, call, more actions.
    <button type="button" className="flex cursor-pointer flex-col items-center gap-1 rounded-md py-2 text-xs text-ink-subtle hover:bg-surface-alt">
      <span aria-hidden="true" className="flex size-9 items-center justify-center rounded-full border border-border-strong">
        {icon}
      </span>
      {label}
    </button>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="text-sm break-words">{children}</dd>
    </div>
  );
}

type Order = Extract<MessageAttachment, { type: "order_summary" }>;

/** Customer details + current order. Rendered inline (xl+) and in the mobile sheet. */
export function CustomerPanel({ detail, order }: { detail: ConversationDetail; order: Order | null }) {
  const c = detail.customer;
  return (
    <div className="flex flex-col gap-4.5 p-5">
      <div className="flex items-center gap-3">
        <CustomerAvatar name={c.name} size="lg" />
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-base font-semibold">{c.name}</span>
          <span className="text-[13px] text-ink-muted">Nouveau client{c.city ? ` · ${c.city}` : ""}</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-1.5 text-center">
        <QuickAction icon={<OrdersIcon size={16} />} label="Commande" />
        <QuickAction icon={<PencilIcon />} label="Note" />
        <QuickAction icon={<PhoneIcon size={16} />} label="Appeler" />
        <QuickAction icon={<MoreHorizontalIcon />} label="Plus" />
      </div>

      <details open className="group border-t border-border pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden">
          <h2 className="text-[15px] font-semibold">Détails du client</h2>
          <ChevronDownIcon className="text-ink-muted transition-transform group-open:rotate-180 motion-reduce:transition-none" />
        </summary>
        <dl className="mt-3 flex flex-col gap-3">
          <Field label="Téléphone">
            {c.phone ? (
              <a href={`tel:${c.phone}`} className="cursor-pointer text-teal-700 underline-offset-2 hover:underline">
                {formatPhone(c.phone)}
              </a>
            ) : (
              <span className="text-ink-muted">Non renseigné</span>
            )}
          </Field>
          <Field label="Ville">{c.city ?? <span className="text-ink-muted">Non renseignée</span>}</Field>
          <Field label="Langue">{c.language ? languageLabels[c.language] : <span className="text-ink-muted">Inconnue</span>}</Field>
          <Field label="Source">{c.sourceLabel ?? (detail.conversation.channel === "comment" ? "Commentaire Facebook" : "Messenger")}</Field>
          <Field label="Premier message">{fullDateTime(c.firstMessageAt)}</Field>
        </dl>
      </details>

      {order && (
        <section aria-labelledby="order-title" className="flex flex-col gap-2.5 border-t border-border pt-4">
          <div className="flex items-center justify-between gap-2">
            <h2 id="order-title" className="text-[15px] font-semibold">
              Commande en cours
            </h2>
            <Badge tone="warning">En attente</Badge>
          </div>
          {order.lines.map((l) => (
            <div key={l.label} className="flex justify-between gap-3 text-sm">
              <span>{l.label}</span>
              <span className="shrink-0">{formatDT(l.amount)}</span>
            </div>
          ))}
          <div className="flex justify-between gap-3 text-sm text-ink-muted">
            <span>Livraison</span>
            <span>{formatDT(order.delivery.amount)}</span>
          </div>
          <div className="flex justify-between gap-3 text-[15px] font-semibold">
            <span>Total</span>
            <span>{formatDT(order.total)}</span>
          </div>
          {/* TODO(orders): create and confirm the order. */}
          <button type="button" className="min-h-10 cursor-pointer rounded-md bg-teal-700 text-sm font-medium text-surface hover:bg-teal-800">
            Confirmer la commande
          </button>
        </section>
      )}
    </div>
  );
}
