import "server-only";
import crypto from "node:crypto";
import type { BillingEvent, PaymentProvider } from "./types";

// CCBill (procesador apto para +18). Documentación:
//   FlexForms + precio dinámico: https://ccbill.com/doc/dynamic-pricing-flexforms
//   formDigest:                  https://ccbill.com/doc/formdigest-value
//   Webhooks:                    https://ccbill.com/doc/webhooks-user-guide
// Variables: CCBILL_CLIENT_ACCNUM, CCBILL_CLIENT_SUBACC, CCBILL_FLEXFORM_ID,
//            CCBILL_SALT, CCBILL_WEBHOOK_KEY (clave propia que pones en la URL del webhook)

const CCBILL_IP_PREFIXES = ["64.38.212.", "64.38.215.", "64.38.240.", "64.38.241."];

function env(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Falta ${name}.`);
  return v;
}

function md5(s: string) {
  return crypto.createHash("md5").update(s).digest("hex");
}

function money(n: number) {
  return Number(n).toFixed(2);
}

function num(v: unknown): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

export const ccbill: PaymentProvider = {
  id: "ccbill",
  label: "CCBill",
  checkoutUrl(session) {
    const price = money(session.amount_usd);
    const period = String(session.interval_days);
    const rebills = "99";
    const currency = "840"; // USD; CCBill cobra en la moneda del comprador y nos liquida en USD
    const digest = md5(`${price}${period}${price}${period}${rebills}${currency}${env("CCBILL_SALT")}`);
    const q = new URLSearchParams({
      clientAccnum: env("CCBILL_CLIENT_ACCNUM"),
      clientSubacc: env("CCBILL_CLIENT_SUBACC"),
      initialPrice: price,
      initialPeriod: period,
      recurringPrice: price,
      recurringPeriod: period,
      numRebills: rebills,
      currencyCode: currency,
      formDigest: digest,
      "X-checkout_id": session.id,
    });
    return `https://api.ccbill.com/wap-frontflex/flexforms/${env("CCBILL_FLEXFORM_ID")}?${q}`;
  },
  async parseWebhook(req, rawBody) {
    const url = new URL(req.url);
    if (url.searchParams.get("key") !== env("CCBILL_WEBHOOK_KEY")) throw new Error("Clave de webhook inválida");
    const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();
    if (!CCBILL_IP_PREFIXES.some((p) => ip.startsWith(p))) throw new Error(`IP no autorizada: ${ip}`);

    const ctype = req.headers.get("content-type") ?? "";
    const b: Record<string, string> = ctype.includes("json")
      ? (JSON.parse(rawBody) as Record<string, string>)
      : Object.fromEntries(new URLSearchParams(rawBody));
    const type = url.searchParams.get("eventType") ?? "";
    const subRef = String(b.subscriptionId ?? "");
    const txRef = String(b.transactionId ?? "");
    const amount = num(b.accountingInitialPrice ?? b.accountingAmount ?? b.billedInitialPrice ?? b.billedAmount);
    const raw = { eventType: type, ...b };

    switch (type) {
      case "NewSaleSuccess":
        return [{ type: "sale", checkoutId: String(b["X-checkout_id"] ?? ""), subscriptionRef: subRef, transactionRef: txRef || `sale-${subRef}`, amountUsd: amount, raw }];
      case "NewSaleFailure":
        return [{ type: "sale_failed", checkoutId: b["X-checkout_id"] ?? null, reason: b.failureReason, raw }];
      case "RenewalSuccess":
        return [{ type: "renewal", subscriptionRef: subRef, transactionRef: txRef, amountUsd: amount, nextRenewal: b.nextRenewalDate ?? null, raw }];
      case "RenewalFailure":
        return [{ type: "renewal_failed", subscriptionRef: subRef, reason: b.failureReason, raw }];
      case "Cancellation":
        return [{ type: "cancel", subscriptionRef: subRef, raw }];
      case "Expiration":
        return [{ type: "expire", subscriptionRef: subRef, raw }];
      case "Refund":
      case "Return":
      case "Void":
        return [{ type: "refund", transactionRef: txRef || null, subscriptionRef: subRef || null, chargeback: false, raw }];
      case "Chargeback":
        return [{ type: "refund", transactionRef: txRef || null, subscriptionRef: subRef || null, chargeback: true, raw }];
      default:
        return [{ type: "ignored", raw }];
    }
  },
};
