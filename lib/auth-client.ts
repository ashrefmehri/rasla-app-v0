import { createAuthClient } from "better-auth/react";
import { organizationClient } from "better-auth/client/plugins";

/**
 * Better Auth client (browser). Same origin as the app, so no baseURL needed.
 * Forms use server actions (lib/actions/auth.ts); this is for client-only needs
 * like useSession() or switching the active shop later.
 */
export const authClient = createAuthClient({
  plugins: [organizationClient()],
});
