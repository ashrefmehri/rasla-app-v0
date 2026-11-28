"use client";

import { useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { CheckIcon } from "@/components/landing/icons";
import { signInAction } from "@/lib/actions/auth";
import { signInSchema } from "@/lib/validation/auth";
import { fieldErrors } from "@/lib/validation/errors";
import { AuthField } from "./AuthField";
import { FormError } from "./FormError";
import { PasswordField } from "./PasswordField";
import { formHeading, formStack, formSubtitle, formTitle } from "./rhythm";
import { SubmitButton, textLink } from "./SubmitButton";

type Field = "email" | "password";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState<string>();
  const [pending, startTransition] = useTransition();

  // Client errors (same schema as the server) appear after the first submit and follow typing.
  const values = { email, password, rememberMe };
  const clientErrors = submitted ? fieldErrors<Field>(signInSchema.safeParse(values).error) : {};
  const errors = { ...serverErrors, ...clientErrors };

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setServerErrors({});
    setFormError(undefined);
    const found = fieldErrors<Field>(signInSchema.safeParse(values).error);
    if (found.email || found.password) {
      document.getElementById(found.email ? "email" : "password")?.focus();
      return;
    }
    startTransition(async () => {
      // On success the action redirects (/app, or /bienvenue/boutique without a shop).
      const res = await signInAction(values);
      if (res?.fieldErrors) setServerErrors(res.fieldErrors as Partial<Record<Field, string>>);
      if (res?.error) setFormError(res.error);
    });
  }

  return (
    <form noValidate onSubmit={onSubmit} className="w-full max-w-100" aria-busy={pending}>
      <Stagger trigger="load" gap={0.06} delay={0.1} className={formStack}>
        <StaggerItem className={formHeading}>
          <h1 className={formTitle}>Bon retour parmi nous</h1>
          <p className={formSubtitle}>Connectez-vous pour voir vos messages et vos commandes.</p>
        </StaggerItem>

        <StaggerItem>
          <AuthField
            id="email"
            name="email"
            type="email"
            label="Adresse e-mail"
            autoComplete="email"
            inputMode="email"
            required
            value={email}
            error={errors.email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </StaggerItem>

        <StaggerItem className="flex flex-col gap-1.5">
          <PasswordField
            id="password"
            name="password"
            label="Mot de passe"
            autoComplete="current-password"
            required
            value={password}
            error={errors.password}
            onChange={(e) => setPassword(e.target.value)}
            labelAside={
              // TODO(auth): /mot-de-passe-oublie page (authClient.requestPasswordReset), once e-mails are sent.
              <Link href="#" className={`hidden text-sm lg:inline ${textLink}`}>
                Mot de passe oublié ?
              </Link>
            }
          />
          <Link href="#" className={`self-end text-sm lg:hidden ${textLink}`}>
            Mot de passe oublié ?
          </Link>
        </StaggerItem>

        <StaggerItem>
          <label className="inline-flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-ink-subtle">
            <input
              type="checkbox"
              name="rememberMe"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className="flex size-5 items-center justify-center rounded-sm border border-control-border bg-surface text-transparent peer-checked:border-teal-700 peer-checked:bg-teal-700 peer-checked:text-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700"
            >
              <CheckIcon size={13} strokeWidth={3} />
            </span>
            Rester connecté sur cet appareil
          </label>
        </StaggerItem>

        <StaggerItem className="flex flex-col gap-3">
          <FormError message={formError} />
          <SubmitButton loading={pending} loadingLabel="Connexion…">
            Se connecter
          </SubmitButton>
        </StaggerItem>

        <StaggerItem>
          <p className="text-center text-[15px] text-ink-muted">
            Pas encore de compte ?{" "}
            <Link href="/inscription" className="cursor-pointer font-semibold text-teal-700 hover:underline">
              Créer un compte gratuit
            </Link>
          </p>
        </StaggerItem>
      </Stagger>
    </form>
  );
}
