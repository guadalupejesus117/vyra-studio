import { adminClient, publicOrigin } from "@/lib/server/admin";
import { errorResponse, HttpError, requireUser } from "@/lib/server/auth";
import { providerFor, type ContentType, type PayMethod } from "@/lib/server/payments";

// Inicia un pago: valida usuario, plan y creador; guarda la confirmación de
// edad; crea la sesión de cobro y devuelve la URL del procesador.
export async function POST(req: Request) {
  try {
    const user = await requireUser(req);
    const body = (await req.json().catch(() => ({}))) as { planId?: string; termsAccepted?: boolean; ageConfirmed?: boolean; method?: PayMethod };
    if (!body.termsAccepted) throw new HttpError(400, "Debes aceptar los términos para continuar.");
    if (!body.planId) throw new HttpError(400, "Falta el plan.");

    const db = adminClient();

    // Freno contra abuso: máximo 8 intentos de pago por usuario cada 10 minutos.
    const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
    const { count: recent } = await db
      .from("checkout_sessions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .gte("created_at", since);
    if ((recent ?? 0) >= 8) throw new HttpError(429, "Demasiados intentos de pago seguidos. Espera unos minutos.");

    const { data: plan } = await db
      .from("plans")
      .select("id, name, price_usd, interval_days, is_active, creator_id, creators(id, status, profile_id, display_name, commission, content_type)")
      .eq("id", body.planId)
      .maybeSingle();
    const p = plan as unknown as {
      id: string; name: string; price_usd: number; interval_days: number; is_active: boolean; creator_id: string;
      creators: { id: string; status: string; profile_id: string | null; display_name: string; commission: number; content_type: ContentType } | null;
    } | null;
    if (!p || !p.is_active || p.creators?.status !== "active") {
      throw new HttpError(404, "Este plan no está disponible.");
    }
    if (p.creators?.profile_id === user.id) throw new HttpError(400, "No puedes suscribirte a tu propio perfil.");

    // La categoría de la creadora decide la pasarela: +18 nunca pasa por Stripe.
    const kind: ContentType = p.creators?.content_type === "adult" ? "adult" : "general";
    const method: PayMethod = body.method === "crypto" ? "crypto" : "card";
    if (kind === "adult" && !body.ageConfirmed) throw new HttpError(400, "Confirma que eres mayor de 18 años.");
    const provider = providerFor(kind, method);
    if (!provider) {
      throw new HttpError(400, method === "crypto" ? "El pago con cripto aún no está activado." : "El pago con tarjeta para esta creadora aún no está activado. Prueba con cripto.");
    }
    if (kind === "adult" && provider.id === "stripe") throw new HttpError(500, "Configuración inválida de pagos.");

    // Registro de aceptación de términos (y de edad en creadoras +18)
    await db.from("age_confirmations").insert({
      user_id: user.id,
      method: kind === "adult" ? "self_declared_18" : "terms_accepted",
      ip: (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || null,
      user_agent: req.headers.get("user-agent"),
    });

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

    // ¿La creadora ya conectó su cuenta de Stripe? Entonces el cobro se reparte solo.
    const { data: cpi } = await db
      .from("creator_private_info")
      .select("stripe_account_id, stripe_ready")
      .eq("creator_id", p.creator_id)
      .maybeSingle();
    const conn = cpi as { stripe_account_id: string | null; stripe_ready: boolean } | null;
    const url = await provider.checkoutUrl(cs as never, {
      origin: publicOrigin(req),
      buyerEmail: user.email ?? null,
      planName: p.name,
      creatorName: p.creators?.display_name ?? "Creadora",
      destination: provider.id === "stripe" && conn?.stripe_ready ? conn.stripe_account_id : null,
      commission: Number(p.creators?.commission ?? 0.15),
    });
    return Response.json({ url, checkoutId: (cs as { id: string }).id, provider: provider.id });
  } catch (err) {
    return errorResponse(err);
  }
}
