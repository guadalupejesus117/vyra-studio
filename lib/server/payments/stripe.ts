import "server-only";
import { stripe, stripeInterval, verifyStripeSignature } from "../stripe";
import type { BillingEvent, PaymentProvider } from "./types";

// Stripe Checkout (página de pago alojada por Stripe) en modo suscripción.
// - Moneda local del comprador: activar "Adaptive Pricing" en el Dashboard de Stripe.
// - Si la creadora conectó su cuenta (Stripe Connect), el cobro se reparte solo:
//   Enlazo se queda application_fee_percent y el resto va a la creadora.
// Variables: STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET

type Obj = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : v && typeof v === "object" && "id" in v ? String((v as Obj).id) : null);

function invoiceSubscription(inv: Obj): string | null {
  return (
    str(inv.subscription) ??
    str(((inv.parent as Obj | undefined)?.subscription_details as Obj | undefined)?.subscription) ??
    null
  );
}

export const stripeProvider: PaymentProvider = {
  id: "stripe",
  label: "Stripe",
  localCurrency: true,

  async checkoutUrl(session, ctx) {
    const { interval, interval_count } = stripeInterval(session.interval_days);
    const subscription_data: Obj = {
      metadata: { checkout_id: session.id, creator_id: session.creator_id },
    };
    if (ctx.destination) {
      subscription_data.application_fee_percent = Math.round(ctx.commission * 10000) / 100;
      subscription_data.transfer_data = { destination: ctx.destination };
    }
    const cs = await stripe<{ url: string }>("POST", "checkout/sessions", {
      mode: "subscription",
      client_reference_id: session.id,
      customer_email: ctx.buyerEmail ?? undefined,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: Math.round(Number(session.amount_usd) * 100),
            recurring: { interval, interval_count },
            product_data: { name: `${ctx.creatorName} · ${ctx.planName}` },
          },
        },
      ],
      metadata: { checkout_id: session.id, destination: ctx.destination ?? "" },
      subscription_data,
      success_url: `${ctx.origin}/pago/resultado?c=${session.id}`,
      cancel_url: `${ctx.origin}/pago/resultado?c=${session.id}&cancelado=1`,
    });
    return cs.url;
  },

  async parseWebhook(req, rawBody) {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!secret) throw new Error("Falta STRIPE_WEBHOOK_SECRET");
    verifyStripeSignature(rawBody, req.headers.get("stripe-signature"), secret);
    const ev = JSON.parse(rawBody) as { type: string; data: { object: Obj; previous_attributes?: Obj } };
    const o = ev.data.object;
    const raw = { type: ev.type, id: (ev as unknown as Obj).id };

    switch (ev.type) {
      case "checkout.session.completed": {
        if (o.mode !== "subscription" || o.payment_status !== "paid") return [{ type: "ignored", raw }];
        const meta = (o.metadata as Obj) ?? {};
        return [{
          type: "sale",
          checkoutId: String(meta.checkout_id ?? o.client_reference_id ?? ""),
          subscriptionRef: str(o.subscription) ?? "",
          transactionRef: str(o.invoice) ?? String(o.id),
          amountUsd: Number(o.amount_total ?? 0) / 100,
          payoutAuto: Boolean(meta.destination),
          customerRef: str(o.customer),
          raw: { ...raw, presentment: o.presentment_details ?? null },
        }];
      }
      case "invoice.paid": {
        // La primera factura ya se registró con checkout.session.completed
        if (o.billing_reason !== "subscription_cycle") return [{ type: "ignored", raw }];
        const sub = invoiceSubscription(o);
        if (!sub) return [{ type: "ignored", raw }];
        const lines = ((o.lines as Obj)?.data as Obj[]) ?? [];
        const end = (lines[0]?.period as Obj | undefined)?.end;
        return [{
          type: "renewal",
          subscriptionRef: sub,
          transactionRef: String(o.id),
          amountUsd: Number(o.amount_paid ?? 0) / 100,
          nextRenewal: typeof end === "number" ? new Date(end * 1000).toISOString() : null,
          raw,
        }];
      }
      case "invoice.payment_failed": {
        const sub = invoiceSubscription(o);
        return sub ? [{ type: "renewal_failed", subscriptionRef: sub, raw }] : [{ type: "ignored", raw }];
      }
      case "customer.subscription.updated": {
        const prev = ev.data.previous_attributes ?? {};
        if (!("cancel_at_period_end" in prev)) return [{ type: "ignored", raw }];
        return [{ type: o.cancel_at_period_end ? "cancel" : "resume", subscriptionRef: String(o.id), raw }];
      }
      case "customer.subscription.deleted":
        return [{ type: "expire", subscriptionRef: String(o.id), raw }];
      case "charge.refunded":
      case "charge.dispute.created": {
        const dispute = ev.type === "charge.dispute.created";
        let customer = str(o.customer);
        if (dispute && str(o.charge)) {
          const ch = await stripe<Obj>("GET", `charges/${str(o.charge)}`).catch(() => null);
          customer = ch ? str(ch.customer) : null;
        }
        return [{
          type: "refund",
          transactionRef: str(o.invoice),
          subscriptionRef: null,
          customerRef: customer,
          chargeback: dispute,
          raw: { ...raw, charge: dispute ? str(o.charge) : String(o.id) },
        }];
      }
      default:
        return [{ type: "ignored", raw }];
    }
  },

  async cancelAtPeriodEnd(subscriptionRef) {
    await stripe("POST", `subscriptions/${subscriptionRef}`, { cancel_at_period_end: true });
  },
};
