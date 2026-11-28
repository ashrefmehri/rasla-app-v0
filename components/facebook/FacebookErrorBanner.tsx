"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CrossIcon } from "@/components/layout/icons";

/**
 * Errors returned by the Facebook connect flow as ?erreur=<code>.
 * Set by /api/facebook/callback when the user cancels, has no page, refuses
 * permissions, or a Graph call fails (and by connectPage when the pending list expired).
 */
export const facebookErrors = {
  annule: "Connexion annulée. Vous pouvez réessayer quand vous voulez.",
  "aucune-page": "Aucune page trouvée. Vérifiez que vous êtes administrateur de la page.",
  permissions: "Rasla a besoin de toutes les autorisations demandées pour répondre à vos clients.",
  echec: "La connexion a échoué. Réessayez dans un instant.",
} as const;

export type FacebookErrorCode = keyof typeof facebookErrors;

/** Dismissible error banner. Reads ?erreur= (wrap in <Suspense>: it reads the URL). */
export function FacebookErrorBanner() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const code = params.get("erreur") as FacebookErrorCode | null;
  const [dismissed, setDismissed] = useState<string | null>(null);

  const message = code && code in facebookErrors ? facebookErrors[code] : null;
  if (!message || dismissed === code) return null;

  function dismiss() {
    setDismissed(code);
    // Drop ?erreur= so a refresh doesn't show it again.
    const next = new URLSearchParams(params);
    next.delete("erreur");
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  return (
    <div role="alert" className="flex items-start gap-3 rounded-md border border-error/30 bg-error-bg py-2.5 ps-3.5 pe-1.5 text-sm text-error">
      <p className="flex-1 py-1 leading-normal">{message}</p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Fermer le message"
        className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-sm hover:bg-error/10"
      >
        <CrossIcon size={16} />
      </button>
    </div>
  );
}
