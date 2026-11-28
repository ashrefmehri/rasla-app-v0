import Link from "next/link";
import { TealBackdrop } from "@/components/brand/TealBackdrop";
import { ArrowIcon, BellIcon, CheckIcon, CrossIcon, HelpIcon, LockIcon, ShieldIcon } from "@/components/layout/icons";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";
import { Skeleton } from "@/components/ui/Skeleton";
import type { AppContext } from "@/lib/app-context";
import { formatPhone } from "@/lib/format";
import { onboardingSteps, stepNumber, TOTAL_STEPS, type OnboardingStep } from "@/lib/onboarding";

/** Header actions of the home page (static). */
export function HomeActions() {
  return (
    <>
      <Link
        href="/app/aide"
        className="hidden min-h-10 cursor-pointer items-center gap-2 rounded-md border border-border-strong px-3.5 text-sm text-ink hover:border-teal-700 hover:text-teal-700 sm:flex"
      >
        <HelpIcon size={18} />
        Besoin d&apos;aide ?
      </Link>
      {/* TODO(notifications): open the notifications panel. */}
      <button
        type="button"
        aria-label="Notifications"
        className="flex size-10 cursor-pointer items-center justify-center rounded-md border border-border-strong text-ink-subtle hover:border-teal-700 hover:text-teal-700"
      >
        <BellIcon />
      </button>
    </>
  );
}

/** /app first visit, setup not finished. Data comes from the DB via getAppContext (in the page). */
export function SetupHome({ ctx }: { ctx: AppContext }) {
  return (
    <Stagger trigger="load" gap={0.08} className="flex flex-col gap-6">
      <StaggerItem>
        <SetupCard ctx={ctx} />
      </StaggerItem>
      <StaggerItem className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <StepsChecklist ctx={ctx} />
        <CapabilitiesCard />
      </StaggerItem>
      <StaggerItem>
        <WeekStats />
      </StaggerItem>
    </Stagger>
  );
}

/**
 * Same frame as SetupHome while the session/DB loads (no layout shift).
 * The static cards (capabilities, week) are real; only the data cards are skeletons.
 */
export function SetupHomeSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <TealBackdrop
        circles="card"
        aria-hidden
        className="flex flex-wrap items-center justify-between gap-7 rounded-3xl px-5 py-6 sm:px-8 sm:py-7"
      >
        <div className="flex flex-[1_1_420px] flex-col gap-3.5">
          <span className="block h-6.5 w-56 animate-pulse rounded-full bg-white/12 motion-reduce:animate-none" />
          <span className="block h-7 w-full max-w-130 animate-pulse rounded-sm bg-white/12 motion-reduce:animate-none sm:h-7.5" />
          <span className="block h-7 w-3/4 max-w-100 animate-pulse rounded-sm bg-white/12 motion-reduce:animate-none sm:h-7.5" />
          <div className="flex max-w-115 items-center gap-3">
            <div className="flex flex-1 gap-1">
              {onboardingSteps.map((s) => (
                <span key={s.id} className="h-1.5 flex-1 rounded-full bg-white/25" />
              ))}
            </div>
            <span className="block h-5 w-10 rounded-sm bg-white/12" />
          </div>
        </div>
        <div className="flex h-38 w-full max-w-90 flex-col justify-center gap-3 rounded-[18px] border border-white/16 bg-white/8 px-5.5 py-5">
          <span className="block h-4 w-44 rounded-sm bg-white/12" />
          <span className="block h-5 w-60 rounded-sm bg-white/12" />
          <span className="mt-1 block h-11 w-48 rounded-full bg-white/20" />
        </div>
      </TealBackdrop>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <section className="flex min-w-0 flex-col gap-2 rounded-lg border border-border p-4 lg:col-span-2">
          <div className="flex items-center justify-between px-1 pb-1.5">
            <h2 className="text-[15px] font-semibold">Vos étapes</h2>
            <Skeleton className="h-4 w-10" />
          </div>
          <ol className="flex flex-col gap-1">
            {onboardingSteps.map((s) => (
              <li key={s.id} className="flex items-center gap-3.5 rounded-xl px-3 py-3">
                <Skeleton className="size-7 shrink-0 rounded-full" />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <span className="text-sm font-medium text-ink-subtle">{s.title}</span>
                  <Skeleton className="h-3.5 w-2/3" />
                </div>
                <Skeleton className="h-5.5 w-18 rounded-full" />
              </li>
            ))}
          </ol>
        </section>
        <CapabilitiesCard />
      </div>
      <WeekStats />
    </div>
  );
}

function remainingTitle(n: number) {
  return n === 1
    ? "Plus qu'une étape avant que Rasla réponde à vos clients."
    : `Plus que ${n} étapes avant que Rasla réponde à vos clients.`;
}

function SetupCard({ ctx }: { ctx: AppContext }) {
  const { doneCount, done, current } = ctx.status;
  const percent = Math.round((doneCount / TOTAL_STEPS) * 100);
  return (
    <TealBackdrop
      as="section"
      circles="card"
      aria-labelledby="setup-title"
      className="flex flex-wrap items-center justify-between gap-7 rounded-3xl px-5 py-6 sm:px-8 sm:py-7"
    >
      <div className="flex flex-[1_1_420px] flex-col gap-3.5">
        <span className="cursor-default self-start rounded-full bg-white/12 px-3 py-1.25 text-[13px] select-none">
          Mise en route · {doneCount} sur {TOTAL_STEPS} terminées
        </span>
        <h2 id="setup-title" className="text-xl leading-[1.2] font-semibold tracking-[-0.03em] sm:text-[22px]">
          {remainingTitle(TOTAL_STEPS - doneCount)}
        </h2>
        <div className="flex max-w-115 items-center gap-3">
          <div
            role="progressbar"
            aria-label="Progression de la mise en route"
            aria-valuemin={0}
            aria-valuemax={TOTAL_STEPS}
            aria-valuenow={doneCount}
            aria-valuetext={`${doneCount} étapes sur ${TOTAL_STEPS}`}
            className="flex flex-1 gap-1"
          >
            {onboardingSteps.map((s) => (
              <span key={s.id} className={`h-1.5 flex-1 rounded-full ${done[s.id] ? "bg-surface" : "bg-white/25"}`} />
            ))}
          </div>
          <span className="text-sm text-on-teal">{percent}&nbsp;%</span>
        </div>
      </div>

      {current && (
        <div className="flex max-w-90 flex-col items-start gap-2.5 rounded-[18px] border border-white/16 bg-white/8 px-5.5 py-5">
          <span className="text-[13px] text-on-teal-muted">Prochaine étape · {current.estimate}</span>
          <span className="text-base font-semibold">{current.title}</span>
          <Link
            href={current.href}
            className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-full bg-surface px-5.5 text-sm font-semibold text-teal-900 transition-transform duration-200 hover:-translate-y-0.5 hover:bg-teal-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            {"ctaLong" in current ? current.ctaLong : current.cta}
            <ArrowIcon />
          </Link>
        </div>
      )}
    </TealBackdrop>
  );
}

/** Real detail for finished steps. */
function doneDetail(step: OnboardingStep, ctx: AppContext): string {
  switch (step.id) {
    case "compte":
      return ctx.user.email;
    case "boutique":
      return `${ctx.shop.name} · ${formatPhone(ctx.shop.phone)}`;
    case "facebook":
      return "Page Facebook connectée";
    case "assistant":
      return "L'assistant répond à vos clients";
    default:
      return step.description;
  }
}

function StepsChecklist({ ctx }: { ctx: AppContext }) {
  const { done, doneCount, current } = ctx.status;
  const currentNumber = current ? stepNumber(current.id) : 0;
  return (
    <section
      aria-labelledby="steps-title"
      className="flex min-w-0 flex-col gap-2 rounded-lg border border-border p-4 lg:col-span-2"
    >
      <div className="flex items-center justify-between px-1 pb-1.5">
        <h2 id="steps-title" className="text-[15px] font-semibold">
          Vos étapes
        </h2>
        <span className="text-[13px] text-ink-muted">
          {doneCount} sur {TOTAL_STEPS}
        </span>
      </div>
      <ol className="flex flex-col gap-1">
        {onboardingSteps.map((step, i) => {
          const n = i + 1;
          const isDone = done[step.id];
          const isCurrent = current?.id === step.id;

          if (isDone)
            return (
              <li key={step.id} className="flex items-center gap-3.5 rounded-xl px-3 py-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-success-bg text-success">
                  <CheckIcon />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-sm font-medium text-ink-subtle">{step.title}</span>
                  <span className="truncate text-[13px] text-ink-muted">{doneDetail(step, ctx)}</span>
                </div>
                <Badge tone="success">Terminé</Badge>
              </li>
            );

          if (isCurrent)
            return (
              <li
                key={step.id}
                aria-current="step"
                className="relative flex flex-wrap items-center gap-3.5 overflow-hidden rounded-xl bg-teal-100 px-3 py-3.5 before:absolute before:inset-y-0 before:start-0 before:w-0.75 before:bg-teal-700 sm:px-4"
              >
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-teal-700 text-sm font-semibold text-surface">
                  {n}
                </span>
                <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-0.5">
                  <span className="text-sm font-semibold text-teal-700">{step.title}</span>
                  <span className="text-[13px] text-ink-subtle">{step.description}</span>
                </div>
                <Link
                  href={step.href}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded-md bg-teal-700 px-4 text-sm font-medium text-surface hover:bg-teal-800"
                >
                  {step.cta}
                </Link>
              </li>
            );

          return (
            <li key={step.id} className="flex flex-wrap items-center gap-3.5 rounded-xl px-3 py-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-border-strong text-sm font-semibold text-ink-muted">
                {n}
              </span>
              <div className="flex min-w-0 flex-[1_1_220px] flex-col gap-0.5">
                <span className="text-sm font-medium">{step.title}</span>
                <span className="text-[13px] text-ink-muted">{step.description}</span>
              </div>
              <span className="flex items-center gap-1.5 text-[13px] text-ink-muted">
                <LockIcon />
                Après l&apos;étape {currentNumber}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function CapabilitiesCard() {
  const can = ["Lire et répondre aux messages de votre page", "Répondre aux commentaires sous vos publications"];
  const never = ["Jamais publier sur votre page", "Jamais voir votre profil personnel"];
  return (
    <section aria-labelledby="trust-title" className="flex min-w-0 flex-col gap-3.5 rounded-lg border border-border p-4">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 items-center justify-center rounded-md bg-teal-100 text-teal-700">
          <ShieldIcon />
        </span>
        <h2 id="trust-title" className="text-[15px] font-semibold">
          Ce que Rasla pourra faire
        </h2>
      </div>
      <ul className="flex flex-col gap-2.5 text-sm leading-normal">
        {can.map((t) => (
          <li key={t} className="flex gap-2.5">
            <CheckIcon className="text-success" />
            <span>
              <span className="sr-only">Oui : </span>
              {t}
            </span>
          </li>
        ))}
        {never.map((t) => (
          <li key={t} className="flex gap-2.5 text-ink-subtle">
            <CrossIcon className="text-ink-muted" />
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-auto text-[13px] leading-normal text-ink-muted">
        Vous pouvez déconnecter votre page à tout moment dans{" "}
        <Link href="/app/connexions" className="cursor-pointer text-teal-700 underline underline-offset-2">
          Connexions
        </Link>
        .
      </p>
    </section>
  );
}

function WeekStats() {
  const stats = ["Messages reçus", "Répondus par l'IA", "Commandes", "Chiffre d'affaires"];
  return (
    <section aria-labelledby="stats-title" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="stats-title" className="text-[15px] font-semibold">
          Votre semaine
        </h2>
        <span className="text-sm text-ink-muted">Vos chiffres apparaîtront ici dès les premiers messages.</span>
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((label) => (
          <li
            key={label}
            className="flex flex-col gap-2.5 rounded-lg border border-dashed border-border-strong bg-surface-alt p-4"
          >
            <span className="text-sm text-ink-muted">{label}</span>
            <span aria-hidden="true" className="text-2xl font-semibold tracking-[-0.03em] text-control-border">
              —
            </span>
            <span className="text-[13px] text-ink-muted">Pas encore de données</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
