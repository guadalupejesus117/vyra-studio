import "server-only";
import crypto from "node:crypto";
import type { BillingEvent, PaymentProvider } from "./types";

// NOWPayments: cobro en cripto (USDT, BTC, etc.). Sirve para todas las creadoras
// y para cobrar +18 desde hoy. Es un pago único por periodo: no se renueva solo;
// al vencer, el fan vuelve a pagar.
// Documentación: https://nowpayments.io (API → Invoices, IPN)
// Variables: NOWPAYMENTS_API_KEY, NOWPAYMENTS_IPN_SECRET
// En NOWPayments → Store settings → IPN: usa el mismo secreto. El aviso llega a
//   https://TU-DIRECCION/api/payments/webhook/nowpayments

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Falta ${name}.`);
  return v;
}

function sortKeys(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === "object") {
    return Object.keys(v as object)
      .sort()
      .reduce((o, k) => ({ ...o, [k]: sortKeys((v as Record<string, unknown>)[k]) }), {} as Record<string, unknown>);
  }
  return v;
}

export function nowpaymentsSignature(body: unknown, secret: string) {
  return crypto.createHmac("sha512", secret).update(JSON.stringify(sortKeys(body))).digest("hex");
}

export const nowpayments: PaymentProvider = {
  id: "nowpayments",
  label: "Cripto (NOWPayments)",
  async checkoutUrl(session, ctx) {
    const base = process.env.NOWPAYMENTS_API_BASE || "https://api.nowpayments.io/v1";
    const res = await fetch(`${base}/invoice`, {
      method: "POST",
      headers: { "x-api-key": env("NOWPAYMENTS_API_KEY"), "Content-Type": "application/json" },
      body: JSON.stringify({
        price_amount: Number(session.amount_usd),
        price_currency: "usd",
        order_id: session.id,
        order_description: `${ctx.planName} · ${ctx.creatorName} · ${session.interval_days} días`,
        ipn_callback_url: `${ctx.origin}/api/payments/webhook/nowpayments`,
        success_url: `${ctx.origin}/pago/resultado?c=${session.id}`,
        cancel_url: `${ctx.origin}/pago/resultado?c=${session.id}&cancelado=1`,
      }),
    });
    const j = (await res.json().catch(() => ({}))) as { invoice_url?: string; message?: string };
    if (!res.ok || !j.invoice_url) throw new Error(j.message || "No se pudo crear el cobro en cripto.");
    return j.invoice_url;
  },

  async parseWebhook(req, rawBody) {
    const got = (req.headers.get("x-nowpayments-sig") ?? "").toLowerCase();
    const body = JSON.parse(rawBody) as Record<string, unknown>;
    const want = nowpaymentsSignature(body, env("NOWPAYMENTS_IPN_SECRET"));
    if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) {
      throw new Error("Firma inválida");
    }
    const id = String(body.payment_id ?? "");
    const order = String(body.order_id ?? "");
    const raw = body;
    const ev: BillingEvent[] = [];
    switch (body.payment_status) {
      case "finished":
        ev.push({
          type: "sale",
          checkoutId: order,
          subscriptionRef: `np_${id}`,
          transactionRef: id,
          amountUsd: Number(body.price_amount ?? 0),
          autoRenew: false,
          raw,
        });
        break;
      case "failed":
      case "expired":
        ev.push({ type: "sale_failed", checkoutId: order || null, reason: String(body.payment_status), raw });
        break;
      case "refunded":
        ev.push({ type: "refund", transactionRef: id, subscriptionRef: `np_${id}`, chargeback: false, raw });
        break;
      default:
        // waiting / confirming / confirmed / sending / partially_paid: aún no se activa
        ev.push({ type: "ignored", raw });
    }
    return ev;
  },
};
