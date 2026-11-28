/**
 * Onboarding steps: single source of truth for the "Mise en route" card,
 * the "Étape X sur 5" badges and the step routes.
 *
 * TODO(data model):
 * - Step 1 (/inscription) creates the User: { email, passwordHash }.
 * - Step 2 (/bienvenue/boutique) creates the Shop: { name, ownerName, phone } owned by that User.
 * - Later steps attach the Facebook page, products/delivery, and the assistant settings to the Shop.
 */
export const onboardingSteps = [
  {
    id: "compte",
    label: "Créer votre compte",
    short: "Votre compte",
    title: "Créer votre compte",
    description: "Votre e-mail et votre mot de passe.",
    href: "/inscription",
    cta: "Créer mon compte",
    estimate: "environ 1 minute",
  },
  {
    id: "boutique",
    label: "Votre boutique : nom et téléphone",
    short: "Votre boutique",
    title: "Votre boutique",
    description: "Le nom de votre boutique et votre téléphone.",
    href: "/bienvenue/boutique",
    cta: "Compléter",
    estimate: "environ 1 minute",
  },
  {
    id: "facebook",
    label: "Connecter votre page Facebook",
    short: "Votre page Facebook",
    title: "Connecter votre page Facebook",
    description: "Rasla lit vos messages Messenger et les commentaires de vos publications.",
    href: "/bienvenue/facebook",
    cta: "Connecter",
    ctaLong: "Connecter ma page",
    estimate: "environ 2 minutes",
  },
  {
    id: "produits",
    label: "Ajouter vos produits et la livraison",
    short: "Vos produits",
    title: "Ajouter vos produits et la livraison",
    description: "Prix, tailles, stock et frais de livraison par ville.",
    href: "/bienvenue/produits",
    cta: "Ajouter",
    ctaLong: "Ajouter mes produits",
    estimate: "environ 5 minutes",
  },
  {
    id: "assistant",
    label: "Tester puis activer l'assistant",
    short: "L'assistant",
    title: "Tester puis activer l'assistant",
    description: "Essayez-le vous-même avant qu'il réponde à vos clients.",
    href: "/app/assistant",
    cta: "Tester",
    ctaLong: "Tester l'assistant",
    estimate: "environ 3 minutes",
  },
] as const;

export type OnboardingStep = (typeof onboardingSteps)[number];

/** Which steps are done, plus the derived counts. Built by getOnboardingStatus (server). */
export type OnboardingStatus = {
  done: Record<OnboardingStepId, boolean>;
  doneCount: number;
  /** First step not done yet, or null when setup is complete. */
  current: OnboardingStep | null;
  complete: boolean;
};

export type OnboardingStepId = (typeof onboardingSteps)[number]["id"];

export const TOTAL_STEPS = onboardingSteps.length;

/** 1-based position of a step. */
export function stepNumber(id: OnboardingStepId): number {
  return onboardingSteps.findIndex((s) => s.id === id) + 1;
}

/** "Étape 2 sur 5 · Votre boutique" (or without the label when `short` is false). */
export function stepBadge(id: OnboardingStepId, withLabel = true): string {
  const n = stepNumber(id);
  const base = `Étape ${n} sur ${TOTAL_STEPS}`;
  return withLabel ? `${base} · ${onboardingSteps[n - 1].short}` : base;
}

export function nextStepHref(id: OnboardingStepId): string {
  return onboardingSteps[stepNumber(id)]?.href ?? "/app";
}
