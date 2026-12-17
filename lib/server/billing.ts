import "server-only";
import { adminClient } from "./admin";
import { createSingleUseInvite, removeMember, revokeInvite, telegramEnabled } from "./telegram";
import type { BillingEvent } from "./payments/types";

// Núcleo de cobros. Solo lo llama el servidor tras verificar un webhook.
// Todo es idempotente: si el procesador repite un aviso, no se cobra/activa doble.

const DAY = 86400000;

type SubRow = {
  id: string;
  user_id: string;
  creator_id: string;
  plan_id: string;
  status: string;
  ends_at: string;
  auto_renew: boolean;
  provider: string | null;
};

function money(n: number) {
  return Math.round(n * 100) / 100;
}

async function commissionFor(creatorId: string) {
  const { data } = await adminClient().from("creators").select("commission").eq("id", creatorId).single();
  return Number((data as { commission: number } | null)?.commission ?? 0.15);
}

async function paymentExists(provider: string, ref: string) {
  const { data } = await adminClient()
    .from("payments")
    .select("id")
    .eq("provider", provider)
    .eq("provider_ref", ref)
    .maybeSingle();
  return Boolean(data);
}

async function insertPayment(p: {
  provider: string;
  ref: string;
  sub: { id: string; user_id: string; creator_id: string };
  amount: number;
  kind: "initial" | "renewal";
  raw: unknown;
  payoutAuto?: boolean;
}) {
  const rate = await commissionFor(p.sub.creator_id);
  const commission = money(p.amount * rate);
  const { error } = await adminClient().from("payments").insert({
    subscription_id: p.sub.id,
    user_id: p.sub.user_id,
    creator_id: p.sub.creator_id,
    amount_usd: money(p.amount),
    currency: "USD",
    provider: p.provider,
    provider_ref: p.ref,
    status: "paid",
    kind: p.kind,
    commission_usd: commission,
    creator_net_usd: money(p.amount - commission),
    payout_auto: Boolean(p.payoutAuto),
    raw: p.raw as object,
  });
  // 23505 = ya existía (aviso repetido): no es error
  if (error && error.code !== "23505") throw error;
}

async function subByRef(provider: string, ref: string): Promise<SubRow | null> {
  const { data } = await adminClient()
    .from("subscriptions")
    .select("id, user_id, creator_id, plan_id, status, ends_at, auto_renew, provider")
    .eq("provider", provider)
    .eq("provider_subscription_id", ref)
    .maybeSingle();
  return (data as SubRow) ?? null;
}

// ---------- Acceso (Telegram) ----------

export async function grantAccess(sub: { id: string; user_id: string; creator_id: string }) {
  const db = adminClient();
  const { data: existing } = await db
    .from("access_grants")
    .select("id")
    .eq("subscription_id", sub.id)
    .eq("status", "active")
    .maybeSingle();
  if (existing) return;

  const { data: c } = await db
    .from("creators")
    .select("display_name, telegram_chat_id")
    .eq("id", sub.creator_id)
    .single();
  const creator = c as { display_name: string; telegram_chat_id: string | null };
  let invite: string | null = null;
  if (telegramEnabled() && creator?.telegram_chat_id) {
    try {
      invite = await createSingleUseInvite(creator.telegram_chat_id, `Enlazo ${sub.id.slice(0, 8)}`);
    } catch (e) {
      console.error("No se pudo crear la invitación de Telegram", e);
    }
  }
  await db.from("access_grants").insert({
    subscription_id: sub.id,
    user_id: sub.user_id,
    creator_id: sub.creator_id,
    invite_link: invite,
  });
}

export async function revokeAccess(subscriptionId: string) {
  const db = adminClient();
  const { data } = await db
    .from("access_grants")
    .select("id, invite_link, telegram_user_id, creators(telegram_chat_id)")
    .eq("subscription_id", subscriptionId)
    .eq("status", "active");
  for (const g of (data as unknown as {
    id: string;
    invite_link: string | null;
    telegram_user_id: string | null;
    creators: { telegram_chat_id: string | null } | null;
  }[]) ?? []) {
    const chat = g.creators?.telegram_chat_id;
    if (telegramEnabled() && chat) {
      if (g.invite_link) await revokeInvite(chat, g.invite_link);
      if (g.telegram_user_id) {
        await removeMember(chat, g.telegram_user_id).catch((e) => console.error("Telegram kick", e));
      }
    }
    await db.from("access_grants").update({ status: "revoked", revoked_at: new Date().toISOString() }).eq("id", g.id);
  }
}

// ---------- Eventos del procesador ----------

export async function handleEvent(provider: string, ev: BillingEvent): Promise<string> {
  const db = adminClient();

  switch (ev.type) {
    case "sale": {
      if (await paymentExists(provider, ev.transactionRef)) return "duplicado";
      const { data: cs } = await db.from("checkout_sessions").select("*").eq("id", ev.checkoutId).maybeSingle();
      const session = cs as {
        id: string; user_id: string; creator_id: string; plan_id: string;
        amount_usd: number; interval_days: number; status: string; provider: string;
      } | null;
      if (!session) throw new Error(`Checkout desconocido: ${ev.checkoutId}`);
      if (session.provider !== provider) throw new Error("El checkout es de otro procesador");
      // Un aviso con un monto menor al precio no activa nada (centavos de tolerancia).
      // Stripe queda fuera: con precios locales su total puede venir convertido.
      if (provider !== "stripe" && ev.amountUsd && ev.amountUsd + 0.01 < Number(session.amount_usd)) {
        throw new Error(`Monto pagado (${ev.amountUsd}) menor al precio (${session.amount_usd})`);
      }

      // Si ya tenía una suscripción activa con este creador, se suma el tiempo
      const { data: prev } = await db
        .from("subscriptions")
        .select("id, status, ends_at")
        .eq("user_id", session.user_id)
        .eq("creator_id", session.creator_id)
        .maybeSingle();
      const p = prev as { status: string; ends_at: string } | null;
      const base = p && p.status === "active" && new Date(p.ends_at).getTime() > Date.now()
        ? new Date(p.ends_at).getTime()
        : Date.now();
      const ends = new Date(base + session.interval_days * DAY).toISOString();

      const { data: sub, error } = await db
        .from("subscriptions")
        .upsert(
          {
            user_id: session.user_id,
            creator_id: session.creator_id,
            plan_id: session.plan_id,
            status: "active",
            started_at: new Date().toISOString(),
            ends_at: ends,
            auto_renew: ev.autoRenew ?? true,
            canceled_at: null,
            provider,
            provider_subscription_id: ev.subscriptionRef,
            provider_customer_id: ev.customerRef ?? null,
          },
          { onConflict: "user_id,creator_id" }
        )
        .select("id, user_id, creator_id")
        .single();
      if (error) throw error;
      const s = sub as { id: string; user_id: string; creator_id: string };

      await insertPayment({ provider, ref: ev.transactionRef, sub: s, amount: ev.amountUsd || Number(session.amount_usd), kind: "initial", raw: ev.raw, payoutAuto: ev.payoutAuto });
      await db
        .from("checkout_sessions")
        .update({ status: "paid", provider_ref: ev.subscriptionRef, completed_at: new Date().toISOString() })
        .eq("id", session.id);
      await grantAccess(s);
      return "suscripción activada";
    }

    case "renewal": {
      if (await paymentExists(provider, ev.transactionRef)) return "duplicado";
      const sub = await subByRef(provider, ev.subscriptionRef);
      if (!sub) throw new Error(`Suscripción desconocida: ${ev.subscriptionRef}`);
      const { data: plan } = await db.from("plans").select("interval_days").eq("id", sub.plan_id).single();
      const days = Number((plan as { interval_days: number } | null)?.interval_days ?? 30);
      const base = Math.max(Date.now(), new Date(sub.ends_at).getTime());
      const ends = ev.nextRenewal ? new Date(ev.nextRenewal).toISOString() : new Date(base + days * DAY).toISOString();
      await db.from("subscriptions").update({ status: "active", ends_at: ends }).eq("id", sub.id);
      // Si el alta se repartió por Stripe Connect, las renovaciones también
      const { data: firstPay } = await db
        .from("payments")
        .select("payout_auto")
        .eq("subscription_id", sub.id)
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();
      const auto = ev.payoutAuto ?? Boolean((firstPay as { payout_auto: boolean } | null)?.payout_auto);
      await insertPayment({ provider, ref: ev.transactionRef, sub, amount: ev.amountUsd, kind: "renewal", raw: ev.raw, payoutAuto: auto });
      await grantAccess(sub);
      return "renovada";
    }

    case "sale_failed": {
      if (ev.checkoutId) await db.from("checkout_sessions").update({ status: "failed" }).eq("id", ev.checkoutId);
      return "pago rechazado";
    }

    case "renewal_failed":
      // El procesador reintenta; si al final no cobra, manda "expire"
      return "renovación rechazada";

    case "cancel": {
      const sub = await subByRef(provider, ev.subscriptionRef);
      if (sub) {
        await db.from("subscriptions")
          .update({ auto_renew: false, canceled_at: new Date().toISOString() })
          .eq("id", sub.id);
      }
      return "renovación cancelada (el acceso sigue hasta la fecha de fin)";
    }

    case "resume": {
      const sub = await subByRef(provider, ev.subscriptionRef);
      if (sub) await db.from("subscriptions").update({ auto_renew: true, canceled_at: null }).eq("id", sub.id);
      return "renovación reactivada";
    }

    case "expire": {
      const sub = await subByRef(provider, ev.subscriptionRef);
      if (sub) {
        await db.from("subscriptions").update({ status: "expired", auto_renew: false }).eq("id", sub.id);
        await revokeAccess(sub.id);
      }
      return "expirada y acceso retirado";
    }

    case "refund": {
      let subId: string | null = null;
      let marked = false;
      const status = ev.chargeback ? "chargeback" : "refunded";
      if (ev.transactionRef) {
        const { data } = await db
          .from("payments")
          .update({ status, commission_usd: 0, creator_net_usd: 0 })
          .eq("provider", provider)
          .eq("provider_ref", ev.transactionRef)
          .select("subscription_id")
          .maybeSingle();
        subId = (data as { subscription_id: string } | null)?.subscription_id ?? null;
        marked = !!data;
      }
      if (!subId && ev.subscriptionRef) subId = (await subByRef(provider, ev.subscriptionRef))?.id ?? null;
      if (!subId && ev.customerRef) {
        // Stripe: ubicar por cliente
        const { data: s } = await db
          .from("subscriptions")
          .select("id")
          .eq("provider", provider)
          .eq("provider_customer_id", ev.customerRef)
          .order("started_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        subId = (s as { id: string } | null)?.id ?? null;
      }
      if (subId && !marked) {
        // Sin referencia exacta del cobro: se marca su último pago cobrado
        const { data: last } = await db
          .from("payments")
          .select("id")
          .eq("subscription_id", subId)
          .eq("status", "paid")
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle();
        if (last) {
          await db.from("payments").update({ status, commission_usd: 0, creator_net_usd: 0 }).eq("id", (last as { id: string }).id);
        }
      }
      if (subId) {
        await db.from("subscriptions")
          .update({ status: "canceled", auto_renew: false, ends_at: new Date().toISOString() })
          .eq("id", subId);
        await revokeAccess(subId);
      }
      return ev.chargeback ? "contracargo registrado" : "reembolso registrado";
    }

    default:
      return "ignorado";
  }
}

// ---------- Tarea diaria ----------
// - Vence las suscripciones cuya fecha ya pasó y retira el acceso.
// - Con la pasarela de PRUEBA, simula el re-cobro mensual (en CCBill lo hace CCBill
//   y nos avisa por webhook).
export async function runDaily(opts: { simulateRebill: (sub: SubRow) => Promise<boolean> }) {
  const db = adminClient();
  const { data } = await db
    .from("subscriptions")
    .select("id, user_id, creator_id, plan_id, status, ends_at, auto_renew, provider")
    .eq("status", "active")
    .lt("ends_at", new Date().toISOString());
  let renewed = 0;
  let expired = 0;
  for (const sub of (data as SubRow[]) ?? []) {
    if (sub.provider === "sandbox" && sub.auto_renew && (await opts.simulateRebill(sub))) {
      renewed++;
      continue;
    }
    // Si el procesador real aún no mandó la renovación, se da 1 día de gracia
    if (sub.provider && sub.provider !== "sandbox" && sub.auto_renew &&
        Date.now() - new Date(sub.ends_at).getTime() < DAY) {
      continue;
    }
    await db.from("subscriptions").update({ status: "expired" }).eq("id", sub.id);
    await revokeAccess(sub.id);
    expired++;
  }
  return { revisadas: data?.length ?? 0, renovadas: renewed, vencidas: expired };
}
