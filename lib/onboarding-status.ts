import { eq } from "drizzle-orm";
import { db } from "@/db";
import { facebookConnection, organization } from "@/db/schema";
import { onboardingSteps, type OnboardingStatus, type OnboardingStepId } from "./onboarding";

/**
 * Server only (reads the DB). Kept out of lib/onboarding.ts, which client
 * components import for the step labels.
 */
export async function getOnboardingStatus(shopId: string): Promise<OnboardingStatus> {
  const [row] = await db
    .select({ assistantActive: organization.assistantActive, connectionId: facebookConnection.id })
    .from(organization)
    .leftJoin(facebookConnection, eq(facebookConnection.organizationId, organization.id))
    .where(eq(organization.id, shopId))
    .limit(1);

  const done: Record<OnboardingStepId, boolean> = {
    compte: true, // a session exists
    boutique: !!row,
    // Source of truth: a facebook_connection row (organization.facebookPageId mirrors it).
    facebook: !!row?.connectionId,
    produits: false, // TODO(products): true once the shop has at least 1 product
    assistant: !!row?.assistantActive,
  };

  const doneCount = onboardingSteps.filter((s) => done[s.id]).length;
  const current = onboardingSteps.find((s) => !done[s.id]) ?? null;
  return { done, doneCount, current, complete: current === null };
}
