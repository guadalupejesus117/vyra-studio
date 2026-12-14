import "server-only";
import crypto from "node:crypto";
import type { BillingEvent, PaymentProvider } from "./types";

// Procesador de PRUEBA integrado. Funciona exactamente como uno real:
// página de pago aparte -> el "procesador" cobra -> manda un aviso (webhook)
// FIRMADO al servidor -> el servidor activa la suscripción. Ninguna tarjeta real
// se cobra. Se reemplaza cambiando PAYMENT_PROVIDER=ccbill.

export function sandboxSecret() {
  const s = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!s) throw new Error("Falta PAYMENT_WEBHOOK_SECRET.");
  return s;
}

export function sign(body: string) {
  return crypto.createHmac("sha256", sandboxSecret()).update(body).digest("hex");
}

export const TEST_CARDS: Record<string, "ok" | "declined"> = {
  "4242424242424242": "ok",
  "4000000000000002": "declined",
};

export const sandbox: PaymentProvider = {
  id: "sandbox",
  label: "Pasarela de prueba",
  checkoutUrl(session, ctx) {
    return `${ctx.origin}/pago-prueba/${session.id}`;
  },
  async parseWebhook(req, rawBody) {
    const got = req.headers.get("x-vyra-signature") ?? "";
    const want = sign(rawBody);
    if (got.length !== want.length || !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want))) {
      throw new Error("Firma inválida");
    }
    const ev = JSON.parse(rawBody) as BillingEvent;
    return [{ ...ev, raw: JSON.parse(rawBody) } as BillingEvent];
  },
};
