import { Suspense } from "react";
import Image from "next/image";
import { AuthPanel, panelCard, thirdCard } from "@/components/auth/AuthShell";
import { SetupSteps } from "@/components/auth/SetupSteps";
import { CheckIcon } from "@/components/layout/icons";
import { FloatingCard } from "@/components/motion/FloatingCard";
import { getAppContext } from "@/lib/app-context";
import { initials } from "@/lib/format";

/** Shop ↔ Rasla link card. The shop name streams in (session + DB). */
async function ShopLink() {
  const { shop } = await getAppContext();
  return <LinkBody name={shop.name} short={initials(shop.name)} />;
}

function LinkBody({ name, short }: { name: string; short: string }) {
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="flex size-11.5 items-center justify-center rounded-lg bg-peach-100 font-bold text-peach-800">
          {short}
        </span>
        <span className="mx-2 flex-1 border-t-2 border-dashed border-teal-200" />
        <span className="flex size-11.5 items-center justify-center rounded-lg bg-teal-100">
          <Image src="/brand/mark-teal.png" alt="" width={28} height={28} draggable={false} className="pointer-events-none" />
        </span>
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="truncate text-sm font-semibold">{name} ↔ Rasla</span>
        <span className="text-[13px] text-ink-muted">Messages et commentaires</span>
      </div>
    </>
  );
}

/** Right panel of onboarding step 3 (desktop only, decorative). */
export function FacebookShowcase() {
  return (
    <AuthPanel
      badge="Presque prêt"
      title="Votre page, votre assistant."
      text="Une fois connectée, Rasla répond à vos clients dans leur langue, même la nuit."
    >
      <FloatingCard
        delay={0.4}
        className="start-0 top-0 w-90"
        cardClassName={`${panelCard} flex flex-col gap-3.5 rounded-[22px] p-5`}
      >
        <SetupSteps current="facebook" />
      </FloatingCard>

      <FloatingCard
        delay={0.75}
        phase={0.8}
        className="end-0 top-15 w-62.5"
        cardClassName={`${panelCard} flex flex-col gap-3.5 rounded-[20px] p-4.5`}
      >
        <Suspense fallback={<LinkBody name="Votre boutique" short="…" />}>
          <ShopLink />
        </Suspense>
      </FloatingCard>

      <FloatingCard
        delay={1.1}
        phase={1.6}
        className={`end-10 bottom-2.5 ${thirdCard}`}
        cardClassName={`${panelCard} flex items-center gap-3 rounded-full py-2.5 ps-2.5 pe-4.5`}
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-success-bg text-success">
          <CheckIcon size={17} strokeWidth={2.4} />
        </span>
        <span className="text-sm font-semibold">Déconnexion en 1 clic</span>
        <span className="text-[13px] text-ink-muted">dans Connexions</span>
      </FloatingCard>
    </AuthPanel>
  );
}
