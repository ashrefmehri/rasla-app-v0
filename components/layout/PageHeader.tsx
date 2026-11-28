import { Suspense, type ReactNode } from "react";
import { Skeleton } from "@/components/ui/Skeleton";
import { getAppContext } from "@/lib/app-context";
import { initials } from "@/lib/format";
import { UserMenu } from "./UserMenu";

/**
 * Top of every /app page: breadcrumb, title, actions slot, avatar menu.
 * Static except the avatar, which streams in behind <Suspense> (it reads the session).
 * `title` may itself be a streamed node (e.g. "Bienvenue, {name}").
 */
export function PageHeader({
  title,
  crumb,
  actions,
}: {
  title: ReactNode;
  /** Current page name in the breadcrumb ("Rasla › Accueil"). Defaults to the title. */
  crumb?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <nav aria-label="Fil d'Ariane" className="text-[13px] text-ink-muted">
          <ol className="flex items-center gap-1">
            <li>Rasla</li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="font-medium text-ink">
              {crumb ?? title}
            </li>
          </ol>
        </nav>
        <h1 className="text-[22px] font-semibold tracking-[-0.03em] sm:text-2xl">{title}</h1>
      </div>
      <div className="flex items-center gap-2.5">
        {actions}
        <UserMenuSlot />
      </div>
    </header>
  );
}

/** Avatar menu behind its own Suspense (reads the session). Also used in the icon rail. */
export function UserMenuSlot({ placement = "header" }: { placement?: "header" | "rail" }) {
  return (
    <Suspense fallback={<Skeleton className="size-10 rounded-full" />}>
      <UserAvatar placement={placement} />
    </Suspense>
  );
}

async function UserAvatar({ placement }: { placement: "header" | "rail" }) {
  const { user } = await getAppContext();
  return <UserMenu initials={initials(user.name || user.email)} name={user.name} email={user.email} placement={placement} />;
}
