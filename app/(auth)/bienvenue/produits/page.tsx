import type { Metadata } from "next";
import Link from "next/link";
import { SignedInOnly } from "@/components/auth/Guards";
import { stepBadge } from "@/lib/onboarding";

export const metadata: Metadata = { title: "Vos produits — Rasla" };

// TODO(onboarding): step 4, add products and delivery fees (design to come).
export default function ProduitsStepPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
      <SignedInOnly />
      <h1 className="text-[28px] font-semibold tracking-[-0.03em]">{stepBadge("produits", false)} · Vos produits</h1>
      <p className="text-ink-muted">Cette étape arrive bientôt.</p>
      <Link href="/app" className="cursor-pointer font-semibold text-teal-700 hover:underline">
        Aller à l&apos;accueil
      </Link>
    </main>
  );
}
