import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { formHeading, formStack, formSubtitle, formTitle, mobileBadge, mobileText, mobileTitle } from "@/components/auth/rhythm";
import { FacebookShowcase } from "@/components/facebook/FacebookShowcase";
import { PagePicker } from "@/components/facebook/PagePicker";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAppContext } from "@/lib/app-context";
import { getPendingPages } from "@/lib/facebook/store";
import { stepBadge } from "@/lib/onboarding";
import type { FacebookPageOption } from "@/lib/sample-data";

export const metadata: Metadata = { title: "Choisir votre page — Rasla" };

/** Onboarding step 3, screen 2: pick the page Rasla will answer on. */
export default function ChoosePagePage() {
  return (
    <AuthShell
      showcase={<FacebookShowcase />}
      mobileIntro={
        <>
          <span className={mobileBadge}>{stepBadge("facebook", false)}</span>
          <h1 className={mobileTitle}>Choisissez la page de votre boutique</h1>
          <p className={mobileText}>Rasla répondra uniquement sur celle que vous choisissez.</p>
        </>
      }
    >
      <div className="w-full max-w-110">
        <Stagger trigger="load" gap={0.06} delay={0.1} className={formStack}>
          <StaggerItem className={formHeading}>
            <span className="cursor-default self-start rounded-full bg-teal-100 px-3 py-1 text-[13px] font-semibold text-teal-700 select-none">
              Étape 3 sur 5 · Facebook
            </span>
            <h1 className={formTitle}>Choisissez la page de votre boutique</h1>
            <p className={formSubtitle}>
              Voici les pages que vous administrez. Rasla répondra uniquement sur celle que vous choisissez.
            </p>
          </StaggerItem>
          <StaggerItem>
            <Suspense fallback={<PickerSkeleton />}>
              <PendingPages />
            </Suspense>
          </StaggerItem>
        </Stagger>
      </div>
    </AuthShell>
  );
}

/**
 * Session + shop check, then the pages Facebook returned (saved encrypted by the callback).
 * Tokens are stripped here: only id, name and category reach the browser.
 */
async function PendingPages() {
  const { user, shop } = await getAppContext();
  const pending = await getPendingPages(user.id, shop.id);
  if (!pending || pending.pages.length === 0) redirect("/bienvenue/facebook");

  const pages: FacebookPageOption[] = pending.pages.map(({ id, name, category }) => ({ id, name, category }));
  return <PagePicker pages={pages} />;
}

function PickerSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-4">
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3.5 rounded-lg border border-border-strong p-4">
          <Skeleton className="size-5.5 rounded-full" />
          <Skeleton className="size-11 rounded-lg" />
          <div className="flex flex-1 flex-col gap-1.5">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-3 w-28" />
          </div>
        </div>
      ))}
      <Skeleton className="h-13 w-full rounded-full" />
    </div>
  );
}
