import { adminClient } from "@/lib/server/admin";
import { errorResponse, HttpError, requireUser } from "@/lib/server/auth";
import { providerById } from "@/lib/server/payments";

// El comprador apaga la renovación automática. Conserva el acceso hasta la fecha de fin.
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const { subscriptionId } = (await req.json().catch(() => ({}))) as { subscriptionId?: string };
    const db = adminClient();
    const { data } = await db
      .from("subscriptions")
      .select("id, user_id, provider, provider_subscription_id")
      .eq("id", subscriptionId ?? "")
      .maybeSingle();
    const s = data as { id: string; user_id: string; provider: string | null; provider_subscription_id: string | null } | null;
    if (!s || s.user_id !== user.id) throw new HttpError(404, "Suscripción no encontrada.");
    const p = s.provider ? providerById(s.provider) : null;
    if (p?.cancelAtPeriodEnd && s.provider_subscription_id) await p.cancelAtPeriodEnd(s.provider_subscription_id);
    await db.from("subscriptions").update({ auto_renew: false, canceled_at: new Date().toISOString() }).eq("id", s.id);
    return Response.json({ ok: true });
  } catch (err) {
    return errorResponse(err);
  }
}
