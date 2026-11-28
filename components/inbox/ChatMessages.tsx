import { Fragment } from "react";
import { ImageIcon, SparkleIcon } from "@/components/layout/icons";
import type { MessageAttachment } from "@/db/schema";
import { dayChip, formatDT, isArabicScript, messageTime, sameDay } from "@/lib/inbox/format";
import type { ChatMessage } from "@/lib/inbox/queries";
import { CustomerAvatar } from "./Avatar";

function ProductCard({ a }: { a: Extract<MessageAttachment, { type: "product" }> }) {
  return (
    <div className="flex w-full max-w-68 gap-3 rounded-xl border border-border bg-surface p-2.5">
      <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-md bg-teal-100 text-teal-700">
        <ImageIcon />
      </span>
      <div className="flex min-w-0 flex-col gap-0.75">
        <span className="truncate text-sm font-semibold">{a.name}</span>
        <span className="truncate text-[13px] text-ink-muted">{a.details}</span>
        <span className="text-sm font-semibold text-teal-700">{formatDT(a.price)}</span>
      </div>
    </div>
  );
}

function OrderSummary({ a }: { a: Extract<MessageAttachment, { type: "order_summary" }> }) {
  return (
    <div className="flex w-full max-w-75 flex-col gap-2 rounded-[14px] rounded-se-sm bg-teal-100 p-3.5 text-sm">
      <span className="font-semibold">Récapitulatif de votre commande</span>
      {a.lines.map((l) => (
        <div key={l.label} className="flex justify-between gap-3">
          <span>{l.label}</span>
          <span className="shrink-0">{formatDT(l.amount)}</span>
        </div>
      ))}
      <div className="flex justify-between gap-3 text-ink-subtle">
        <span>{a.delivery.label}</span>
        <span className="shrink-0">{formatDT(a.delivery.amount)}</span>
      </div>
      <div className="flex justify-between gap-3 border-t border-teal-200 pt-2 font-semibold">
        <span>Total</span>
        <span>{formatDT(a.total)}</span>
      </div>
      {a.prompt && <span className="text-ink-subtle">{a.prompt}</span>}
    </div>
  );
}

function Bubble({ m, customerName }: { m: ChatMessage; customerName: string }) {
  const mine = m.sender !== "customer"; // assistant + seller on the end side
  const arabic = isArabicScript(m.text);
  const who =
    m.sender === "customer" ? (
      <strong className="font-semibold">{customerName}</strong>
    ) : m.sender === "assistant" ? (
      <strong className="font-semibold text-teal-700">Assistant</strong>
    ) : (
      <strong className="font-semibold">Vous</strong>
    );
  const time = (
    <time dateTime={m.createdAt.toISOString()} className="text-ink-muted">
      {messageTime(m.createdAt)}
    </time>
  );
  const bubbleTone =
    m.sender === "customer"
      ? "rounded-ss-sm bg-bubble"
      : m.sender === "assistant"
        ? "rounded-se-sm bg-teal-100"
        : "rounded-se-sm border border-border bg-surface";

  return (
    <li className={`flex max-w-[85%] gap-2.5 sm:max-w-[75%] ${mine ? "flex-row-reverse self-end" : "self-start"}`}>
      {m.sender === "customer" ? (
        <CustomerAvatar name={customerName} size="sm" />
      ) : m.sender === "assistant" ? (
        <span aria-hidden="true" className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-teal-700 text-surface">
          <SparkleIcon size={15} strokeWidth={2.2} />
        </span>
      ) : (
        <span aria-hidden="true" className="flex size-7.5 shrink-0 items-center justify-center rounded-full bg-surface-alt text-[11px] font-semibold text-ink-subtle">
          Vous
        </span>
      )}
      <div className={`flex min-w-0 flex-col gap-1.5 ${mine ? "items-end" : "items-start"}`}>
        <span className="text-[13px]">
          {mine ? (
            <>
              {time} {who}
            </>
          ) : (
            <>
              {who} {time}
            </>
          )}
        </span>
        {m.text && (
          <div
            lang={arabic ? "ar" : undefined}
            dir={arabic ? "rtl" : undefined}
            className={`rounded-[14px] px-3.5 py-2.5 text-[15px] whitespace-pre-wrap ${arabic ? "text-base leading-7" : "leading-[22px]"} ${bubbleTone}`}
          >
            {m.text}
          </div>
        )}
        {m.attachments?.map((a, i) =>
          a.type === "product" ? <ProductCard key={i} a={a} /> : <OrderSummary key={i} a={a} />,
        )}
      </div>
    </li>
  );
}

/** Messages with date chips. Server-rendered; scrolling is handled by ChatScroller. */
export function ChatMessages({ messages, customerName }: { messages: ChatMessage[]; customerName: string }) {
  if (messages.length === 0) {
    return <p className="m-auto text-sm text-ink-muted">Aucun message pour le moment.</p>;
  }
  return (
    <ol aria-label="Messages" className="flex flex-col gap-4.5">
      {messages.map((m, i) => (
        <Fragment key={m.id}>
          {(i === 0 || !sameDay(messages[i - 1].createdAt, m.createdAt)) && (
            <li className="cursor-default self-center rounded-full border border-border px-3 py-1 text-xs text-ink-muted select-none">
              {dayChip(m.createdAt)}
            </li>
          )}
          <Bubble m={m} customerName={customerName} />
        </Fragment>
      ))}
    </ol>
  );
}
