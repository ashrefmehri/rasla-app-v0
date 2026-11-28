import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { SignedInOnly } from "@/components/auth/Guards";
import { formHeading, formStack, formSubtitle, formTitle, mobileBadge, mobileText, mobileTitle } from "@/components/auth/rhythm";
import { FacebookErrorBanner } from "@/components/facebook/FacebookErrorBanner";
import { FacebookShowcase } from "@/components/facebook/FacebookShowcase";
import { PermissionsCard } from "@/components/facebook/PermissionsCard";
import { ArrowIcon, InfoIcon } from "@/components/layout/icons";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { stepBadge } from "@/lib/onboarding";

export const metadata: Metadata = { title: "Connecter votre page Facebook — Rasla" };

/** Onboarding step 3, screen 1: explain what Rasla can do, then start the Facebook flow. */
export default function FacebookStepPage() {
  return (
    <AuthShell
      showcase={<FacebookShowcase />}
      mobileIntro={
        <>
          <span className={mobileBadge}>{stepBadge("facebook", false)}</span>
          <h1 className={mobileTitle}>Connectez votre page Facebook</h1>
          <p className={mobileText}>Rasla répondra aux messages et aux commentaires de votre page.</p>
        </>
      }
    >
      <SignedInOnly />
      <div className="w-full max-w-110">
        <Stagger trigger="load" gap={0.06} delay={0.1} className={formStack}>
          <StaggerItem className={formHeading}>
            <span className="cursor-default self-start rounded-full bg-teal-100 px-3 py-1 text-[13px] font-semibold text-teal-700 select-none">
              Étape 3 sur 5 · Facebook
            </span>
            <h1 className={formTitle}>Connectez votre page Facebook</h1>
            <p className={formSubtitle}>
              Rasla répondra aux messages et aux commentaires de votre page. Vous gardez la main à tout moment.
            </p>
          </StaggerItem>

          <StaggerItem>
            <Suspense fallback={null}>
              <FacebookErrorBanner />
            </Suspense>
          </StaggerItem>

          <StaggerItem>
            <PermissionsCard />
          </StaggerItem>

          <StaggerItem>
            <p className="flex items-start gap-2.5 rounded-xl bg-teal-100 px-3.5 py-3 text-sm leading-normal text-ink">
              <InfoIcon className="mt-px text-teal-700" />
              Vous devez être administrateur de la page sur Facebook. Facebook vous demandera de confirmer.
            </p>
          </StaggerItem>

          <StaggerItem>
            {/* Full-page navigation to the route handler (not a client <Link>): it redirects
                to Facebook Login for Business, which returns to /api/facebook/callback. */}
            <ButtonLink href="/api/facebook/connect" native size="lg" className="w-full font-semibold">
              Continuer avec Facebook
              <ArrowIcon />
            </ButtonLink>
          </StaggerItem>

          <StaggerItem className="flex flex-col items-center gap-1.5 text-center">
            <Link href="/app" className="cursor-pointer text-[15px] font-semibold text-teal-700 hover:underline">
              Je le ferai plus tard
            </Link>
            <span className="text-[13px] text-ink-muted">
              Vous pourrez déconnecter votre page à tout moment dans Connexions.
            </span>
          </StaggerItem>
        </Stagger>
      </div>
    </AuthShell>
  );
}
