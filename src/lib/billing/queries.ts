import "server-only";

import { getUsageSummaryForUser } from "@/lib/billing/quota";
import { createClient } from "@/lib/supabase/server";
import type { UsageSummary } from "@/lib/billing/quota";

export type { UsageSummary };

export async function getUserUsageSummary(
  userId: string,
): Promise<UsageSummary | null> {
  const supabase = await createClient();
  return getUsageSummaryForUser(supabase, userId);
}
