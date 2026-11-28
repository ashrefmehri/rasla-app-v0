import { Suspense } from "react";
import { redirectIfSignedIn, requireSession } from "@/lib/session";

/**
 * Session guards for pages. With Cache Components, a session read must sit behind
 * <Suspense>: the static form shell prerenders, the check streams in and redirects
 * if needed. Server actions re-check on their own (never trust the page alone).
 */
async function SignedOutCheck() {
  await redirectIfSignedIn();
  return null;
}

async function SignedInCheck() {
  await requireSession();
  return null;
}

/** /connexion, /inscription: signed-in users go to /app. */
export function GuestOnly() {
  return (
    <Suspense fallback={null}>
      <SignedOutCheck />
    </Suspense>
  );
}

/** /bienvenue/*: a session is required. */
export function SignedInOnly() {
  return (
    <Suspense fallback={null}>
      <SignedInCheck />
    </Suspense>
  );
}
