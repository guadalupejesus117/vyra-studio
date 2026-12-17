"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Balance = {
  creator_id: string;
  sales_count: number;
  gross_usd: number;
  commission_usd: number;
  net_usd: number;
  paid_out_usd: number;
  balance_usd: number;
};
type Payout = { id: string; amount_usd: number; method: string | null; reference: string | null; created_at: string };

const usd = (n: number) => `$${Number(n).toFixed(2)}`;

// Ganancias del creador: ventas, comisión de Enlazo, neto, pagado y saldo.
export default function CreatorEarnings({ userId }: { userId: string }) {
  const [b, setB] = useState<Balance | null>(null);
  const [payouts, setPayouts] = useState<Payout[]>([]);

  useEffect(() => {
    if (!supabase) return;
    const sb = supabase;
    (async () => {
      const { data: c } = await sb.from("creators").select("id").eq("profile_id", userId).maybeSingle();
      const id = (c as { id: string } | null)?.id;
      if (!id) return;
      const [{ data: bal }, { data: po }] = await Promise.all([
        sb.rpc("creator_balances", { p_creator: id }),
        sb.from("payouts").select("id, amount_usd, method, reference, created_at").eq("creator_id", id).order("created_at", { ascending: false }),
      ]);
      setB(((bal as Balance[]) ?? [])[0] ?? null);
      setPayouts((po as Payout[]) ?? []);
    })();
  }, [userId]);

  if (!b) return null;
  return (
    <>
      <h3 className="panel-section-title">Mis ganancias</h3>
      <div className="stat-grid">
        <div className="stat-card"><b>{b.sales_count}</b><small>Cobros aprobados</small></div>
        <div className="stat-card"><b>{usd(b.gross_usd)}</b><small>Ventas brutas</small></div>
        <div className="stat-card"><b>{usd(b.commission_usd)}</b><small>Comisión Enlazo</small></div>
        <div className="stat-card"><b>{usd(b.net_usd)}</b><small>Tu parte</small></div>
        <div className="stat-card"><b>{usd(b.paid_out_usd)}</b><small>Ya pagado</small></div>
        <div className="stat-card"><b>{usd(b.balance_usd)}</b><small>Saldo por cobrar</small></div>
      </div>
      {payouts.length > 0 && (
        <div className="sub-list">
          {payouts.map((p) => (
            <div className="sub-row" key={p.id}>
              <div className="sub-main">
                <div className="sub-name">Pago recibido · {usd(p.amount_usd)}</div>
                <div className="sub-meta">
                  {new Date(p.created_at).toLocaleDateString("es-MX")} · {p.method ?? "—"} {p.reference ? `· ${p.reference}` : ""}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
