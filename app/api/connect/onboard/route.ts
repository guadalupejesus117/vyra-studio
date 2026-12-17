import { adminClient, publicOrigin } from "@/lib/server/admin";
import { errorResponse, HttpError, requireUser } from "@/lib/server/auth";
import { creatorForUser } from "@/lib/server/connect";
import { stripe, stripeEnabled } from "@/lib/server/stripe";

// La creadora conecta su cuenta de Stripe (Stripe Connect Express).
// Stripe le pide sus datos e identidad y desde ahí le deposita lo suyo.
export async function POST(req: Request) {
  try {
    if (!stripeEnabled()) throw new HttpError(400, "Los pagos automáticos con Stripe aún no están activados. Usa PayPal, transferencia o cripto.");
    const user = await requireUser(req);
    const { country } = (await req.json().catch(() => ({}))) as { country?: string };
    const { creator, accountId: existing } = await creatorForUser(user.id);
    if (creator.content_type === "adult") throw new HttpError(400, "Stripe no acepta contenido +18. Enlazo te paga por transferencia, PayPal o cripto.");
    let accountId = existing;
    if (!accountId) {
      if (!country || !/^[A-Z]{2}$/.test(country)) throw new HttpError(400, "Elige tu país.");
      const acct = await stripe<{ id: string }>("POST", "accounts", {
        type: "express",
        country,
        email: user.email ?? undefined,
        business_type: "individual",
        capabilities: { transfers: { requested: true } },
        metadata: { creator_id: creator.id },
      });
      accountId = acct.id;
      await adminClient()
        .from("creator_private_info")
        .upsert({ creator_id: creator.id, stripe_account_id: accountId, stripe_ready: false, payout_method: "stripe", payout_details: "Stripe Connect" });
    }
    const origin = publicOrigin(req);
    const link = await stripe<{ url: string }>("POST", "account_links", {
      account: accountId,
      type: "account_onboarding",
      refresh_url: `${origin}/panel?connect=reintentar`,
      return_url: `${origin}/panel?connect=listo`,
    });
    return Response.json({ url: link.url });
  } catch (err) {
    return errorResponse(err);
  }
}
