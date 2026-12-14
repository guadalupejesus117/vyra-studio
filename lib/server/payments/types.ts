export type CheckoutSession = {
  id: string;
  user_id: string;
  creator_id: string;
  plan_id: string;
  amount_usd: number;
  interval_days: number;
  provider: string;
};

// Evento normalizado que produce cualquier procesador
export type BillingEvent =
  | { type: "sale"; checkoutId: string; subscriptionRef: string; transactionRef: string; amountUsd: number; raw: unknown }
  | { type: "renewal"; subscriptionRef: string; transactionRef: string; amountUsd: number; nextRenewal?: string | null; raw: unknown }
  | { type: "sale_failed"; checkoutId: string | null; reason?: string; raw: unknown }
  | { type: "renewal_failed"; subscriptionRef: string; reason?: string; raw: unknown }
  | { type: "cancel"; subscriptionRef: string; raw: unknown }
  | { type: "expire"; subscriptionRef: string; raw: unknown }
  | { type: "refund"; transactionRef: string | null; subscriptionRef: string | null; chargeback: boolean; raw: unknown }
  | { type: "ignored"; raw: unknown };

export interface PaymentProvider {
  id: string;
  label: string;
  /** URL a la que se manda al comprador para pagar */
  checkoutUrl(session: CheckoutSession, origin: string): string;
  /** Verifica que el aviso venga del procesador y lo traduce a eventos */
  parseWebhook(req: Request, rawBody: string): Promise<BillingEvent[]>;
}
