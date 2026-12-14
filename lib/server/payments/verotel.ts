import "server-only";
import crypto from "node:crypto";
import type { BillingEvent, PaymentProvider } from "./types";

// Verotel FlexPay (apto para +18; alternativa a CCBill).
// Documentación: https://controlcenter.verotel.com/flexpay-doc/subscription.html
// Variables: VEROTEL_SHOP_ID, VEROTEL_SIGNATURE_KEY
// URL de postback en el Control Center de Verotel:
//   https://TU-DIRECCION/api/payments/webhook/verotel
// Verotel manda los avisos por GET y espera la respuesta "OK".

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Falta ${name}.`);
  return v;
}

/** sha256(clave + ":nombre=valor" de cada parámetro, en orden alfabético) */
export function verotelSignature(params: Record<string, string>, key: string) {
  const parts = Object.keys(params)
    .filter((k) => k !== "signature" && params[k] !== "" && params[k] != null)
    .sort()
    .map((k) => `:${k}=${params[k]}`)
    .join("");
  return crypto.createHash("sha256").update(key + parts, "utf8").digest("hex");
}

function eq(a: string, b: string) {
  return a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export const verotel: PaymentProvider = {
  id: "verotel",
  label: "Verotel",
  ack: "OK",
  checkoutUrl(session, ctx) {
    const base = process.env.VEROTEL_BASE_URL || "https://secure.verotel.com/startorder";
    const p: Record<string, string> = {
      version: "4",
      shopID: env("VEROTEL_SHOP_ID"),
      type: "subscription",
      subscriptionType: "recurring",
      priceAmount: Number(session.amount_usd).toFixed(2),
      priceCurrency: "USD",
      period: `P${Math.max(7, session.interval_days)}D`,
      name: `${ctx.planName} · ${ctx.creatorName}`.slice(0, 100),
      referenceID: session.id,
      custom1: session.id,
      successURL: `${ctx.origin}/pago/resultado?c=${session.id}`,
      declineURL: `${ctx.origin}/pago/resultado?c=${session.id}&cancelado=1`,
    };
    const signature = verotelSignature(p, env("VEROTEL_SIGNATURE_KEY"));
    const q = new URLSearchParams({ ...p, signature });
    if (ctx.buyerEmail) q.set("email", ctx.buyerEmail); // email no entra en la firma
    return `${base}?${q.toString()}`;
  },

  async parseWebhook(req, rawBody) {
    const url = new URL(req.url);
    const src = req.method === "GET" ? url.searchParams : new URLSearchParams(rawBody);
    const p: Record<string, string> = {};
    src.forEach((v, k) => (p[k] = v));
    const want = verotelSignature(p, env("VEROTEL_SIGNATURE_KEY"));
    if (!eq((p.signature ?? "").toLowerCase(), want)) throw new Error("Firma inválida");
    if (p.shopID !== env("VEROTEL_SHOP_ID")) throw new Error("Tienda distinta");

    const raw = { ...p };
    const sale = p.saleID ?? "";
    const n = (v?: string) => (Number.isFinite(Number(v)) ? Number(v) : 0);
    const ev: BillingEvent[] = [];
    switch (p.event) {
      case "initial":
        ev.push({
          type: "sale",
          checkoutId: p.referenceID || p.custom1 || "",
          subscriptionRef: sale,
          transactionRef: p.transactionID || sale,
          amountUsd: n(p.priceAmount),
          raw,
        });
        break;
      case "rebill":
        ev.push({
          type: "renewal",
          subscriptionRef: sale,
          transactionRef: p.transactionID || `${sale}-${p.nextChargeOn ?? ""}`,
          amountUsd: n(p.amount),
          nextRenewal: p.nextChargeOn ? new Date(p.nextChargeOn).toISOString() : null,
          raw,
        });
        break;
      case "cancel":
        ev.push({ type: "cancel", subscriptionRef: sale, raw });
        break;
      case "uncancel":
        ev.push({ type: "resume", subscriptionRef: sale, raw });
        break;
      case "expiry":
        ev.push({ type: "expire", subscriptionRef: sale, raw });
        break;
      case "chargeback":
      case "credit":
        ev.push({ type: "refund", transactionRef: p.parentID || null, subscriptionRef: sale, chargeback: p.event === "chargeback", raw });
        break;
      default:
        ev.push({ type: "ignored", raw });
    }
    return ev;
  },
};
