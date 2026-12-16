import "server-only";
import { sandbox } from "./sandbox";
import { ccbill } from "./ccbill";
import { stripeProvider } from "./stripe";
import { verotel } from "./verotel";
import { nowpayments } from "./nowpayments";
import type { PaymentProvider } from "./types";

const PROVIDERS: Record<string, PaymentProvider> = { sandbox, ccbill, stripe: stripeProvider, verotel, nowpayments };

// Qué pasarela usa cada tipo de creadora (todo se configura en Vercel):
//   CARD_PROVIDER        creadoras generales  → stripe (o sandbox para pruebas)
//   ADULT_CARD_PROVIDER  creadoras +18        → ccbill o verotel (NUNCA stripe)
//   CRYPTO_PROVIDER      todas, opcional      → nowpayments (o sandbox)
// PAYMENT_PROVIDER se sigue aceptando como nombre antiguo de CARD_PROVIDER.
// CARD_PROVIDER=off apaga la tarjeta (p. ej. para cobrar solo con cripto).
// Sin CARD_PROVIDER se usa la pasarela de PRUEBA: nunca la dejes así con
// creadoras reales, porque la tarjeta de prueba 4242… daría acceso gratis.

export type ContentType = "general" | "adult";
export type PayMethod = "card" | "crypto";

const ADULT_OK = new Set(["ccbill", "verotel", "sandbox"]);
const OFF = new Set(["off", "none", "no", "0", "false"]);

function norm(v: string | undefined): string | null {
  const s = (v ?? "").trim().toLowerCase();
  return !s || OFF.has(s) ? null : s;
}

// En producción (Vercel) sin CARD_PROVIDER la tarjeta queda APAGADA: así un
// olvido nunca abre la tarjeta de prueba 4242… (acceso gratis) en el sitio real.
// La prueba solo se enciende si se escribe CARD_PROVIDER=sandbox a propósito.
function isProduction() {
  return process.env.VERCEL_ENV === "production" || (!process.env.VERCEL_ENV && process.env.NODE_ENV === "production");
}

function cardId(): string | null {
  const raw = process.env.CARD_PROVIDER?.trim() || process.env.PAYMENT_PROVIDER?.trim();
  if (raw) return norm(raw);
  return isProduction() ? null : "sandbox";
}

function get(id: string | null): PaymentProvider | null {
  return id ? PROVIDERS[id] ?? null : null;
}

export function providerFor(kind: ContentType, method: PayMethod): PaymentProvider | null {
  if (method === "crypto") return get(norm(process.env.CRYPTO_PROVIDER));
  if (kind === "adult") {
    const id = norm(process.env.ADULT_CARD_PROVIDER);
    if (!id) return null;
    if (!ADULT_OK.has(id)) throw new Error(`ADULT_CARD_PROVIDER=${id} no permitido: Stripe no acepta contenido +18.`);
    return get(id);
  }
  return get(cardId());
}

/** ¿Alguna forma de pago está en modo PRUEBA? Solo entonces funciona /api/payments/sandbox/* */
export function sandboxEnabled(): boolean {
  return [cardId(), norm(process.env.ADULT_CARD_PROVIDER), norm(process.env.CRYPTO_PROVIDER)].includes("sandbox");
}

/** Qué opciones de pago ve el fan en la página de una creadora */
export function paymentOptions(kind: ContentType) {
  let card: PaymentProvider | null = null;
  try {
    card = providerFor(kind, "card");
  } catch {
    card = null;
  }
  const crypto = providerFor(kind, "crypto");
  return {
    card: card ? { id: card.id, localCurrency: !!card.localCurrency } : null,
    crypto: crypto ? { id: crypto.id } : null,
  };
}

/** @deprecated se mantiene para código antiguo: pasarela de tarjeta general */
export function activeProvider(): PaymentProvider {
  const p = providerFor("general", "card");
  if (!p) throw new Error("No hay pasarela configurada");
  return p;
}

export function providerById(id: string): PaymentProvider | null {
  return PROVIDERS[id] ?? null;
}

/** Procesador para avisos (webhooks): la pasarela de prueba solo si está encendida. */
export function webhookProvider(id: string): PaymentProvider | null {
  if (id === "sandbox" && !sandboxEnabled()) return null;
  return providerById(id);
}
