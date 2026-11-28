"use client";

import { useState, useTransition } from "react";
import { disconnectPage } from "@/lib/actions/facebook";

/** Two-step confirm (no modal): first click asks, second click disconnects. */
export function DisconnectPageButton({ pageName }: { pageName: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();

  const base = "inline-flex min-h-10 cursor-pointer items-center rounded-full px-5 text-sm font-medium disabled:cursor-wait disabled:opacity-70";

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className={`${base} border border-border-strong text-ink hover:border-error hover:text-error`}
      >
        Déconnecter la page
      </button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirmer la déconnexion">
      <p className="w-full text-sm text-ink-subtle sm:w-auto">
        Rasla ne répondra plus sur « {pageName} ».
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={() => startTransition(() => disconnectPage())}
        className={`${base} bg-error text-surface hover:opacity-90`}
      >
        {pending ? "Déconnexion…" : "Confirmer la déconnexion"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => setConfirming(false)}
        className={`${base} text-ink-subtle hover:text-ink`}
      >
        Annuler
      </button>
    </div>
  );
}
