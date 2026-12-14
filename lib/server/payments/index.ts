import "server-only";
import { sandbox } from "./sandbox";
import { ccbill } from "./ccbill";
import { stripeProvider } from "./stripe";
import type { PaymentProvider } from "./types";

const PROVIDERS: Record<string, PaymentProvider> = { sandbox, ccbill, stripe: stripeProvider };

export function activeProvider(): PaymentProvider {
  const id = process.env.PAYMENT_PROVIDER || "sandbox";
  const p = PROVIDERS[id];
  if (!p) throw new Error(`PAYMENT_PROVIDER desconocido: ${id}`);
  return p;
}

export function providerById(id: string): PaymentProvider | null {
  return PROVIDERS[id] ?? null;
}
