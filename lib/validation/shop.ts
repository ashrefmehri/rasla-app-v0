import { z } from "zod";

/** Onboarding step 2. phone: 8 Tunisian digits (spaces allowed), output as E.164 "+216XXXXXXXX". */
export const shopSchema = z.object({
  ownerName: z.string().trim().min(1, "Entrez votre nom.").max(100),
  shopName: z.string().trim().min(1, "Entrez le nom de votre boutique.").max(100),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .pipe(
      z
        .string()
        .min(1, "Entrez votre numéro de téléphone.")
        .regex(/^\d{8}$/, "Le numéro doit contenir 8 chiffres."),
    )
    .transform((digits) => `+216${digits}`),
});

export type ShopInput = z.input<typeof shopSchema>;
