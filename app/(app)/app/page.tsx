import { Suspense } from "react";
import type { Metadata } from "next";
import { HomeActions, SetupHome, SetupHomeSkeleton } from "@/components/home/SetupHome";
import { ComingSoon } from "@/components/layout/ComingSoon";
import { PageHeader } from "@/components/layout/PageHeader";
import { getAppContext } from "@/lib/app-context";
import { firstName } from "@/lib/format";

export const metadata: Metadata = { title: "Accueil — Rasla" };

/**
 * /app. The frame (header, actions) is static; the title and the content read the
 * session/DB, so they stream in behind <Suspense> with same-size fallbacks.
 */
export default function AppHomePage() {
  return (
    <>
      <PageHeader
        crumb="Accueil"
        title={
          <Suspense fallback="Bienvenue">
            <HomeTitle />
          </Suspense>
        }
        actions={<HomeActions />}
      />
      <Suspense fallback={<SetupHomeSkeleton />}>
        <HomeContent />
      </Suspense>
    </>
  );
}

async function HomeTitle() {
  const { user, shop, status } = await getAppContext();
  if (status.complete) return "Tableau de bord";
  const name = firstName(user.name || shop.ownerName);
  return name ? `Bienvenue, ${name}` : "Bienvenue";
}

/** Setup checklist until all 5 steps are done, then the dashboard. */
async function HomeContent() {
  const ctx = await getAppContext();
  if (!ctx.status.complete) return <SetupHome ctx={ctx} />;
  // TODO(dashboard): build from design/screens/dashboard-home.html.
  return <ComingSoon text="Le tableau de bord arrive bientôt." />;
}
