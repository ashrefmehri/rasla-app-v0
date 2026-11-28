"use client";

import { useEffect, useOptimistic, useRef, useState, useTransition, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { EmojiIcon, PaperclipIcon, ProductsIcon, SendIcon, SparkleIcon } from "@/components/layout/icons";
import { sendSellerMessage, setAssistantActive } from "@/lib/actions/inbox";

/** Scrolls to the latest message on open and whenever a message is added. */
export function ChatScroller({ count, children }: { count: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [count]);
  return (
    <div ref={ref} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain px-4 py-5 sm:px-6">
      {children}
    </div>
  );
}

/** "Assistant actif" switch with optimistic UI. */
export function AssistantSwitch({ conversationId, active }: { conversationId: string; active: boolean }) {
  const [optimistic, setOptimistic] = useOptimistic(active);
  const [, startTransition] = useTransition();
  const toggle = () =>
    startTransition(async () => {
      setOptimistic(!optimistic);
      await setAssistantActive(conversationId, !optimistic);
    });
  return (
    <button
      type="button"
      role="switch"
      aria-checked={optimistic}
      onClick={toggle}
      className={`flex min-h-10 cursor-pointer items-center gap-2 rounded-full px-3 text-[13px] font-semibold ${optimistic ? "bg-teal-100 text-teal-700" : "bg-surface-alt text-ink-subtle"}`}
    >
      <span
        aria-hidden="true"
        className={`flex h-4 w-7 items-center rounded-full p-0.5 transition-colors motion-reduce:transition-none ${optimistic ? "justify-end bg-teal-700" : "justify-start bg-control-border"}`}
      >
        <span className="size-3 rounded-full bg-surface" />
      </span>
      <span className="hidden sm:inline">{optimistic ? "Assistant actif" : "Assistant en pause"}</span>
      <span className="sm:hidden">Assistant</span>
    </button>
  );
}

const toolBtn = "flex size-9 cursor-pointer items-center justify-center rounded-md text-ink-subtle hover:bg-surface-alt hover:text-ink";

/**
 * Message composer. "Envoyer" saves a seller message (the seller takes over:
 * status "you", assistant paused). Enter sends, Shift+Enter adds a line.
 */
export function Composer({ conversationId }: { conversationId: string }) {
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  function submit(e?: FormEvent) {
    e?.preventDefault();
    const value = text.trim();
    if (!value || pending) return;
    setError(undefined);
    startTransition(async () => {
      const res = await sendSellerMessage(conversationId, value);
      if (res.error) setError(res.error);
      else setText("");
    });
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form onSubmit={submit} className="mx-3 mb-3 flex flex-col gap-2 rounded-[14px] border border-border-strong px-3 py-2.5 focus-within:border-teal-700 sm:mx-5 sm:mb-5">
      <label htmlFor="composer" className="sr-only">
        Écrire un message
      </label>
      <textarea
        id="composer"
        rows={1}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder="Écrire un message… (l'assistant se met en pause dans cette conversation)"
        aria-describedby={error ? "composer-error" : undefined}
        className="field-sizing-content max-h-40 min-h-9 resize-none bg-transparent px-1 py-1.5 text-base outline-none placeholder:text-ink-muted sm:text-sm"
      />
      {error && (
        <p id="composer-error" role="alert" className="px-1 text-[13px] text-error">
          {error}
        </p>
      )}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          {/* TODO(inbox): attachments, product picker, emoji picker, AI suggestion. */}
          <button type="button" aria-label="Joindre un fichier" className={toolBtn}>
            <PaperclipIcon />
          </button>
          <button type="button" aria-label="Envoyer un produit" className={toolBtn}>
            <ProductsIcon size={18} />
          </button>
          <button type="button" aria-label="Émoji" className={`${toolBtn} max-sm:hidden`}>
            <EmojiIcon />
          </button>
          <button
            type="button"
            className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border-strong px-3 text-[13px] font-medium text-teal-700 hover:border-teal-700"
          >
            <SparkleIcon size={14} />
            <span className="max-sm:sr-only">Suggérer une réponse</span>
          </button>
        </div>
        <button
          type="submit"
          disabled={pending || !text.trim()}
          className="flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-teal-700 px-4 text-sm font-medium text-surface hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Envoi…" : "Envoyer"}
          <SendIcon />
        </button>
      </div>
    </form>
  );
}
