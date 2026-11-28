import { z } from "zod";

/**
 * Server environment, validated once at startup.
 * Missing or malformed values fail fast with a readable list.
 * Never import this from a Client Component.
 */
const envSchema = z.object({
  DATABASE_URL: z
    .string({ error: "is missing" })
    .regex(/^postgres(ql)?:\/\//, "must be a postgres:// connection string"),
  BETTER_AUTH_SECRET: z.string({ error: "is missing" }).min(32, "must be at least 32 characters"),
  BETTER_AUTH_URL: z.url({ error: "must be a full URL, e.g. http://localhost:3000" }),

  // Meta (Facebook Login for Business + Messenger Platform)
  META_APP_ID: z.string({ error: "is missing" }).regex(/^\d+$/, "must be the numeric Meta app ID"),
  META_APP_SECRET: z.string({ error: "is missing" }).min(16, "looks too short"),
  META_LOGIN_CONFIG_ID: z
    .string({ error: "is missing" })
    .regex(/^\d+$/, "must be the numeric Facebook Login for Business configuration ID"),
  META_GRAPH_VERSION: z.string({ error: "is missing" }).regex(/^v\d+\.\d+$/, "must look like v26.0"),
  // 32 random bytes, base64. Encrypts Facebook tokens at rest (lib/crypto.ts).
  TOKEN_ENCRYPTION_KEY: z
    .string({ error: "is missing" })
    .refine((v) => Buffer.from(v, "base64").length === 32, "must be 32 bytes encoded in base64"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  - ${i.path.join(".")} ${i.message}`);
  throw new Error(
    `Invalid environment variables:\n${lines.join("\n")}\n` +
      `Copy .env.example to .env.local and fill in the values.`,
  );
}

export const env = parsed.data;
