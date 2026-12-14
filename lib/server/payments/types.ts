export type CheckoutSession = {
  id: string;
  user_id: string;
  creator_id: string;
  plan_id: string;
  amount_usd: number;
  interval_days: number;
  provider: string;
};

export type CheckoutContext = {
  origin: string;
  buyerEmail: string | null;
  planName: string;
  creatorName: string;
  /** cuenta de Stripe Connect de la creadora (si ya la conectó) */
  destination: string | null;
  commission: number;
};

// Evento normalizado que produce cualquier procesador
export type BillingEvent =
  | { type: "sale"; checkoutId: string; subscriptionRef: string; transactionRef: string; amountUsd: number; payoutAuto?: boolean; customerRef?: string | null; autoRenew?: boolean; raw: unknown }
  | { type: "renewal"; subscriptionRef: string; transactionRef: string; amountUsd: number; nextRenewal?: string | null; payoutAuto?: boolean; raw: unknown }
  | { type: "sale_failed"; checkoutId: string | null; reason?: string; raw: unknown }
  | { type: "renewal_failed"; subscriptionRef: string; reason?: string; raw: unknown }
  | { type: "cancel"; subscriptionRef: string; raw: unknown }
  | { type: "resume"; subscriptionRef: string; raw: unknown }
  | { type: "expire"; subscriptionRef: string; raw: unknown }
  | { type: "refund"; transactionRef: string | null; subscriptionRef: string | null; customerRef?: string | null; chargeback: boolean; raw: unknown }
  | { type: "ignored"; raw: unknown };

export interface PaymentProvider {
  id: string;
  label: string;
  /** URL a la que se manda al comprador para pagar */
  checkoutUrl(session: CheckoutSession, ctx: CheckoutContext): string | Promise<string>;
  /** Verifica que el aviso venga del procesador y lo traduce a eventos */
  parseWebhook(req: Request, rawBody: string): Promise<BillingEvent[]>;
  /** Texto que el procesador espera como respuesta al aviso (Verotel: "OK") */
  ack?: string;
  /** El procesador cobra en la moneda del comprador (Stripe) o la convierte su banco */
  localCurrency?: boolean;
  /** Apaga la renovación automática en el procesador (si aplica) */
  cancelAtPeriodEnd?(subscriptionRef: string): Promise<void>;
}
