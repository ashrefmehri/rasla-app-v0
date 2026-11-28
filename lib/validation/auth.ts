import { z } from "zod";

/**
 * Shared by the forms (inline errors) and the server actions (same parse before
 * calling Better Auth). French messages match the UI.
 */

const email = z
  .string()
  .trim()
  .min(1, "Entrez votre adresse e-mail.")
  .pipe(z.email("Entrez une adresse e-mail valide."))
  .transform((v) => v.toLowerCase());

export const signUpSchema = z
  .object({
    email,
    password: z.string().min(1, "Entrez un mot de passe.").min(8, "8 caractères minimum.").max(128),
    confirmPassword: z.string().min(1, "Confirmez votre mot de passe."),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmPassword"],
    // Check the match even when another field (e.g. e-mail) is invalid.
    when: (p) => {
      const v = p.value as { password?: unknown; confirmPassword?: unknown };
      return typeof v.password === "string" && typeof v.confirmPassword === "string" && v.confirmPassword !== "";
    },
  });

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Entrez votre mot de passe."),
  rememberMe: z.boolean().default(true),
});

export type SignUpInput = z.input<typeof signUpSchema>;
export type SignInInput = z.input<typeof signInSchema>;
