import { Suspense } from "react";
import type { Metadata } from "next";
import { DisconnectPageButton } from "@/components/facebook/DisconnectPageButton";
import { PageHeader } from "@/components/layout/PageHeader";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAppContext } from "@/lib/app-context";
import { getConnection } from "@/lib/facebook/store";
import { initials } from "@/lib/format";

export const metadata: Metadata = { title: "Connexions — Rasla" };

export default function ConnexionsPage() {
  return (
    <>
      <PageHeader title="Connexions" />
      <section aria-labelledby="facebook-title" className="flex max-w-2xl flex-col gap-4 rounded-lg border border-border p-4">
        <h2 id="facebook-title" className="text-[15px] font-semibold">
          Page Facebook
        </h2>
        <Suspense fallback={<ConnectionSkeleton />}>
          <FacebookConnectionCard />
        </Suspense>
      </section>
    </>
  );
}

const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });

async function FacebookConnectionCard() {
  const { shop } = await getAppContext();
  const connection = await getConnection(shop.id);

  if (!connection) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Badge tone="warning" className="self-start">
            Non connectée
          </Badge>
          <p className="text-sm text-ink-muted">Connectez votre page pour que Rasla réponde à vos clients.</p>
        </div>
        {/* Full page load: the route handler redirects to Facebook. */}
        <ButtonLink href="/api/facebook/connect" native>
          Connecter ma page
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-3.5">
        <span
          aria-hidden="true"
          className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-peach-100 font-bold text-peach-800 select-none"
        >
          {initials(connection.pageName)}
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-sm font-semibold">{connection.pageName}</span>
          <span className="flex flex-wrap items-center gap-2 text-[13px] text-ink-muted">
            <Badge tone="success">Connectée</Badge>
            depuis le {dateFormat.format(connection.connectedAt)}
          </span>
        </div>
      </div>
      <DisconnectPageButton pageName={connection.pageName} />
    </div>
  );
}

function ConnectionSkeleton() {
  return (
    <div aria-busy="true" className="flex items-center gap-3.5">
      <Skeleton className="size-11 rounded-lg" />
      <div className="flex flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-3 w-52" />
      </div>
      <Skeleton className="h-10 w-44 rounded-full" />
    </div>
  );
}
