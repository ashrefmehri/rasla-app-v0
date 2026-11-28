"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { FormError } from "@/components/auth/FormError";
import { SubmitButton } from "@/components/auth/SubmitButton";
import { connectPage } from "@/lib/actions/facebook";
import { initials } from "@/lib/format";
import type { FacebookPageOption } from "@/lib/sample-data";

/** Avatar colors cycle so pages are easy to tell apart. */
const tones = ["bg-peach-100 text-peach-800", "bg-teal-100 text-teal-700", "bg-bubble text-ink-subtle"];

/**
 * Radio group of the user's pages: native inputs (arrow keys, form semantics),
 * styled as cards. The first page is selected by default.
 */
export function PagePicker({ pages }: { pages: FacebookPageOption[] }) {
  const [selected, setSelected] = useState(pages[0]?.id ?? "");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  const page = pages.find((p) => p.id === selected);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!page) return;
    setError(undefined);
    startTransition(async () => {
      // Server checks the id against this user's pending list, saves the encrypted
      // page token, subscribes webhooks, then redirects (replace) to step 4.
      const res = await connectPage(page.id);
      if (res?.error) setError(res.error);
    });
  }

  return (
    <form onSubmit={onSubmit} aria-busy={pending} className="flex flex-col gap-4 lg:gap-[clamp(12px,1.8vh,20px)]">
      <fieldset className="flex flex-col gap-2.5">
        <legend className="sr-only">Vos pages Facebook</legend>
        {pages.map((p, i) => (
          <label
            key={p.id}
            className="flex min-h-control cursor-pointer items-center gap-3.5 rounded-lg border border-border-strong bg-surface p-4 hover:border-control-border has-checked:border-2 has-checked:border-teal-700 has-checked:bg-surface-alt has-checked:p-3.75 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal-700"
          >
            <input
              type="radio"
              name="facebookPage"
              value={p.id}
              checked={selected === p.id}
              onChange={() => setSelected(p.id)}
              className="peer sr-only"
            />
            {/* Custom radio dot (the native input stays for keyboard and screen readers). */}
            <span
              aria-hidden="true"
              className="flex size-5.5 shrink-0 items-center justify-center rounded-full border-2 border-control-border peer-checked:border-teal-700 peer-checked:[&>span]:block"
            >
              <span className="hidden size-2.5 rounded-full bg-teal-700" />
            </span>
            <span
              aria-hidden="true"
              className={`flex size-11 shrink-0 items-center justify-center rounded-lg font-bold select-none ${tones[i % tones.length]}`}
            >
              {initials(p.name)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-[15px] font-semibold">{p.name}</span>
              <span className="truncate text-[13px] text-ink-muted">{p.category}</span>
            </span>
          </label>
        ))}
      </fieldset>

      <FormError message={error} />
      <SubmitButton loading={pending} loadingLabel="Connexion…">
        {page ? `Connecter « ${page.name} »` : "Connecter"}
      </SubmitButton>

      <details className="rounded-xl border border-border px-4 py-3">
        <summary className="cursor-pointer text-sm font-medium">Ma page n&apos;apparaît pas</summary>
        <p className="mt-2.5 text-sm leading-[1.55] text-ink-subtle">
          Vérifiez que vous êtes administrateur de la page, puis reconnectez-vous et cochez-la dans la
          fenêtre de Facebook.{" "}
          <Link href="/bienvenue/facebook" className="cursor-pointer font-medium text-teal-700 underline underline-offset-2">
            Recommencer avec Facebook
          </Link>
        </p>
      </details>
    </form>
  );
}
