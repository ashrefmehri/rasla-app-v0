import type { z } from "zod";

/** First error message per top-level field, e.g. { email: "Entrez une adresse e-mail valide." }. */
export function fieldErrors<T extends string>(error: z.ZodError | undefined): Partial<Record<T, string>> {
  const out: Partial<Record<T, string>> = {};
  for (const issue of error?.issues ?? []) {
    const key = issue.path[0] as T | undefined;
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** Result of an auth/onboarding server action (redirects on success). */
export type ActionResult<F extends string = string> = {
  error?: string;
  fieldErrors?: Partial<Record<F, string>>;
};
