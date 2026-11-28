import { drizzle } from "drizzle-orm/node-postgres";
import { env } from "@/lib/env";
import * as schema from "./schema";

/** Drizzle client (node-postgres pool). Server only. */
export const db = drizzle({ connection: env.DATABASE_URL, schema });
