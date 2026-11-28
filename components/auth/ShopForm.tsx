"use client";

import { useState, useTransition, type ChangeEvent, type FormEvent } from "react";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { createShopAction } from "@/lib/actions/auth";
import { stepBadge } from "@/lib/onboarding";
import { fieldErrors } from "@/lib/validation/errors";
import { shopSchema } from "@/lib/validation/shop";
import { AuthField } from "./AuthField";
import { FormError } from "./FormError";
import { formHeading, formStack, formSubtitle, formTitle } from "./rhythm";
import { SubmitButton } from "./SubmitButton";
import { formatTnPhone } from "./validation";

type Field = "ownerName" | "shopName" | "phone";
type Values = Record<Field, string>;

const ORDER: Field[] = ["ownerName", "shopName", "phone"];

/** Same schema as the server action (which also normalizes the phone to +216…). */
const validate = (v: Values) => fieldErrors<Field>(shopSchema.safeParse(v).error);

/** Onboarding step 2: owner name, shop name, phone. */
export function ShopForm() {
  const [values, setValues] = useState<Values>({ ownerName: "", shopName: "", phone: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const all = validate(values);
  const bind = (f: Field) => ({
    id: f,
    name: f,
    value: values[f],
    required: true,
    error: submitted || touched[f] ? all[f] : undefined,
    onChange: (e: ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [f]: f === "phone" ? formatTnPhone(e.target.value) : e.target.value })),
    onBlur: () => setTouched((t) => ({ ...t, [f]: true })),
  });

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setFormError(undefined);
    const first = ORDER.find((f) => all[f]);
    if (first) {
      document.getElementById(first)?.focus();
      return;
    }
    startTransition(async () => {
      // Creates the organization (shop) and sets it active; redirects to step 3 on success.
      const res = await createShopAction(values);
      if (res?.error) setFormError(res.error);
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} className="w-full max-w-105" aria-busy={pending}>
      <Stagger trigger="load" gap={0.06} delay={0.1} className={formStack}>
        <StaggerItem className={formHeading}>
          <span className="cursor-default self-start rounded-full bg-teal-100 px-3 py-1 text-[13px] font-semibold text-teal-700 select-none">
            {stepBadge("boutique")}
          </span>
          <h1 className={formTitle}>
            Parlez-nous de votre boutique
          </h1>
          <p className={formSubtitle}>
            L&apos;assistant utilise le nom de votre boutique quand il répond à vos clients.
          </p>
        </StaggerItem>

        <StaggerItem>
          <AuthField {...bind("ownerName")} label="Votre nom" autoComplete="name" />
        </StaggerItem>

        <StaggerItem>
          <AuthField {...bind("shopName")} label="Nom de la boutique" autoComplete="organization" />
        </StaggerItem>

        <StaggerItem>
          <AuthField
            {...bind("phone")}
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            label="Téléphone"
            prefix="+216"
            placeholder="20 123 456"
            maxLength={10}
            hint={
              <span className="text-ink-muted">
                Pour vous prévenir quand un client a besoin de vous. Jamais montré aux clients.
              </span>
            }
          />
        </StaggerItem>

        <StaggerItem className="flex flex-col gap-3">
          <FormError message={formError} />
          <SubmitButton loading={pending} loadingLabel="Enregistrement…">
            Continuer
          </SubmitButton>
        </StaggerItem>

        <StaggerItem>
          <p className="text-center text-sm text-ink-muted">
            Vous pourrez modifier ces informations plus tard dans Paramètres.
          </p>
        </StaggerItem>
      </Stagger>
    </form>
  );
}
