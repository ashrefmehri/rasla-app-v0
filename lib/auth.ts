import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { organization } from "better-auth/plugins";
import { db } from "@/db";
import * as schema from "@/db/schema";
import { env } from "@/lib/env";

/**
 * Better Auth (server). One shop = one organization.
 * Extra organization fields: ownerName, phone (E.164, e.g. +21620123456).
 * After changing this file, regenerate the tables: npm run auth:generate, then db:generate.
 */
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  database: drizzleAdapter(db, { provider: "pg", schema }),

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    // Do not block sign-up on verification for now.
    requireEmailVerification: false,
    sendResetPassword: async ({ user, url }) => {
      // TODO(email): send with Resend. Subject "Réinitialiser votre mot de passe".
      console.info(`[auth] password reset for ${user.email}: ${url}`);
    },
  },

  emailVerification: {
    sendOnSignUp: false,
    sendVerificationEmail: async ({ user, url }) => {
      // TODO(email): send with Resend, then turn on sendOnSignUp.
      console.info(`[auth] verify e-mail for ${user.email}: ${url}`);
    },
  },

  // Applies to HTTP calls on /api/auth/* (sign-in/up: 3 per 10 s per IP by default).
  // Server actions call auth.api directly and use lib/rate-limit.ts instead.
  rateLimit: { enabled: true },

  plugins: [
    organization({
      schema: {
        organization: {
          additionalFields: {
            ownerName: { type: "string", required: true, input: true },
            phone: { type: "string", required: true, input: true },
            // Onboarding step 3: set when the Facebook page is connected (server only).
            facebookPageId: { type: "string", required: false, input: false },
            // Onboarding step 5: the assistant answers customers (server only).
            assistantActive: { type: "boolean", required: false, defaultValue: false, input: false },
          },
        },
      },
    }),
    // Must stay last: lets server actions set the session cookies.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
