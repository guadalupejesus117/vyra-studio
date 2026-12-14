import crypto from "node:crypto";
import { handleEvent, runDaily } from "@/lib/server/billing";
import { adminClient } from "@/lib/server/admin";
import { sandboxEnabled } from "@/lib/server/payments";

// Tarea diaria (Vercel Cron la llama con Authorization: Bearer CRON_SECRET).
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }
  const result = await runDaily({
    // Solo para la pasarela de prueba: simula que el procesador re-cobra
    // Si ya no hay pasarela de prueba activa, las suscripciones de prueba vencen
    // normalmente en vez de renovarse gratis para siempre.
    simulateRebill: async (sub) => {
      if (!sandboxEnabled()) return false;
      const { data: s } = await adminClient()
        .from("subscriptions")
        .select("provider_subscription_id, plans(price_usd)")
        .eq("id", sub.id)
        .single();
      const row = s as unknown as { provider_subscription_id: string | null; plans: { price_usd: number } | null };
      if (!row?.provider_subscription_id) return false;
      await handleEvent("sandbox", {
        type: "renewal",
        subscriptionRef: row.provider_subscription_id,
        transactionRef: `sbx_tx_${crypto.randomUUID()}`,
        amountUsd: Number(row.plans?.price_usd ?? 0),
        raw: { simulated: "rebill" },
      });
      return true;
    },
  });
  return Response.json({ ok: true, ...result });
}
