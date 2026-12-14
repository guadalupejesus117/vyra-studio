import "server-only";
import { adminClient } from "./admin";
import { HttpError } from "./auth";
import { stripe } from "./stripe";

export async function creatorForUser(userId: string) {
  const db = adminClient();
  const { data: c } = await db.from("creators").select("id, display_name, content_type").eq("profile_id", userId).maybeSingle();
  if (!c) throw new HttpError(400, "Primero crea tu página de creadora.");
  const { data: cpi } = await db
    .from("creator_private_info")
    .select("stripe_account_id, stripe_ready")
    .eq("creator_id", (c as { id: string }).id)
    .maybeSingle();
  return {
    creator: c as { id: string; display_name: string; content_type: string },
    accountId: (cpi as { stripe_account_id: string | null } | null)?.stripe_account_id ?? null,
  };
}

export async function refreshAccount(creatorId: string, accountId: string) {
  const acct = await stripe<{
    payouts_enabled?: boolean;
    capabilities?: Record<string, string>;
    requirements?: { currently_due?: string[] };
  }>("GET", `accounts/${accountId}`);
  const ready = Boolean(acct.payouts_enabled) && acct.capabilities?.transfers === "active";
  await adminClient()
    .from("creator_private_info")
    .upsert({ creator_id: creatorId, stripe_account_id: accountId, stripe_ready: ready });
  return { ready, pending: acct.requirements?.currently_due ?? [] };
}
