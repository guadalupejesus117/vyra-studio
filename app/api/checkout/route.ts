import { adminClient, publicOrigin } from "@/lib/server/admin";
import { errorResponse, HttpError, requireUser } from "@/lib/server/auth";
import { activeProvider } from "@/lib/server/payments";

// Inicia un pago: valida usuario, plan y creador; guarda la confirmación de
// edad; crea la sesión de cobro y devuelve la URL del procesador.
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const body = (await req.json().catch(() => ({}))) as { planId?: string; ageConfirmed?: boolean };
    if (!body.ageConfirmed) throw new HttpError(400, "Debes confirmar que eres mayor de 18 años.");
    if (!body.planId) throw new HttpError(400, "Falta el plan.");

    const db = adminClient();
    const { data: plan } = await db
      .from("plans")
      .select("id, price_usd, interval_days, is_active, creator_id, creators(id, status, profile_id)")
      .eq("id", body.planId)
      .maybeSingle();
    const p = plan as unknown as {
      id: string; price_usd: number; interval_days: number; is_active: boolean; creator_id: string;
      creators: { id: string; status: string; profile_id: string | null } | null;
    } | null;
    if (!p || !p.is_active || p.creators?.status !== "active") {
      throw new HttpError(404, "Este plan no está disponible.");
    }
    if (p.creators?.profile_id === user.id) throw new HttpError(400, "No puedes suscribirte a tu propio perfil.");

    const provider = activeProvider();
    await db.from("age_confirmations").insert({
      user_id: user.id,
      method: "self_declared",
      ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || null,
      user_agent: req.headers.get("user-agent"),
    });
    await db.from("profiles").update({ is_adult_verified: true }).eq("id", user.id);

    const { data: cs, error } = await db
      .from("checkout_sessions")
      .insert({
        user_id: user.id,
        creator_id: p.creator_id,
        plan_id: p.id,
        amount_usd: p.price_usd,
        interval_days: p.interval_days,
        provider: provider.id,
      })
      .select("id, user_id, creator_id, plan_id, amount_usd, interval_days, provider")
      .single();
    if (error) throw error;

    const url = provider.checkoutUrl(cs as never, publicOrigin(req));
    return Response.json({ url, checkoutId: (cs as { id: string }).id, provider: provider.id });
  } catch (err) {
    return errorResponse(err);
  }
}
