import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "@/lib/env";

/**
 * AES-256-GCM for secrets at rest (Facebook tokens). Server only.
 * Format: "v1:" + base64(iv[12] | authTag[16] | ciphertext). The version prefix
 * lets us rotate the key or algorithm later.
 */
const KEY = Buffer.from(env.TOKEN_ENCRYPTION_KEY, "base64");
const VERSION = "v1:";

export function encrypt(plaintext: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", KEY, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return VERSION + Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64");
}

export function decrypt(payload: string): string {
  if (!payload.startsWith(VERSION)) throw new Error("Unsupported encrypted payload version");
  const raw = Buffer.from(payload.slice(VERSION.length), "base64");
  const iv = raw.subarray(0, 12);
  const tag = raw.subarray(12, 28);
  const decipher = createDecipheriv("aes-256-gcm", KEY, iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}
