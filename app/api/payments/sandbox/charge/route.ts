import crypto from "node:crypto";
import { adminClient } from "@/lib/server/admin";
import { errorResponse, HttpError, requireUser } from "@/lib/server/auth";
import { handleEvent } from "@/lib/server/billing";
import { TEST_CARDS } from "@/lib/server/payments/sandbox";
import type { BillingEvent } from "@/lib/server/payments/types";
import { sandboxEnabled } from "@/lib/server/payments";

// "Procesador" de prueba: revisa la tarjeta de prueba y, como haría Stripe,
// manda un webhook FIRMADO a nuestro servidor por HTTP. La activación ocurre
// en el webhook, no aquí.
export async function POST(req: Request) {
  try {
    if (!sandboxEnabled()) {
      throw new HttpError(404, "La pasarela de prueba está apagada.");
    }
    const user = await requireUser(req);
    const body = (await req.json().catch(() => ({}))) as { checkoutId?: string; card?: string; exp?: string; cvc?: string; name?: string };
    const card = String(body.card ?? "").replace(/\D/g, "");
    if (!/^\d{2}\/\d{2}$/.test(String(body.exp ?? "")) || !/^\d{3,4}$/.test(String(body.cvc ?? ""))) {
      throw new HttpError(400, "Revisa la fecha (MM/AA) y el CVC.");
    }
    const db = adminClient();
    const { data } = await db.from("checkout_sessions").select("id, user_id, status, amount_usd").eq("id", body.checkoutId ?? "").maybeSingle();
    const cs = data as { id: string; user_id: string; status: string; amount_usd: number } | null;
    if (!cs || cs.user_id !== user.id) throw new HttpError(404, "Pago no encontrado.");
    if (cs.status !== "open") throw new HttpError(400, "Este pago ya se procesó.");

    const result = TEST_CARDS[card];
    if (!result) throw new HttpError(400, "En modo prueba usa la tarjeta 4242 4242 4242 4242.");

    const event =
      result === "ok"
        ? {
            type: "sale",
            checkoutId: cs.id,
            subscriptionRef: `sbx_sub_${crypto.randomUUID()}`,
            transactionRef: `sbx_tx_${crypto.randomUUID()}`,
            amountUsd: Number(cs.amount_usd),
            card_last4: card.slice(-4),
          }
        : { type: "sale_failed", checkoutId: cs.id, reason: "Tarjeta rechazada (prueba)" };

    // Se procesa aquí mismo, por el mismo núcleo que usan los avisos reales.
    // (Antes se auto-llamaba por HTTP: fallaba con la protección de despliegues
    // de Vercel y dependía de la cabecera Origin que manda el navegador.)
    await handleEvent("sandbox", { ...event, raw: { ...event, simulated: "sandbox-charge" } } as BillingEvent);
    return Response.json({ ok: result === "ok", status: result === "ok" ? "paid" : "declined" });
  } catch (err) {
    return errorResponse(err);
  }
}
