"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { BarChart, ChartCard, EmptyChart, RankBars, Segmented, UpDownChart, dayLabel, monthLabel, usd } from "@/components/Charts";

type Day = { d: string; gross: number; net: number; n: number };
type Month = { m: string; gross: number; net: number; n: number; new: number; lost: number };
export type CreatorStatsData = { daily: Day[]; monthly: Month[]; active: number; by_plan: { name: string; n: number; gross: number }[] };

// Números de la creadora con gráficas. Todo sale de pagos y suscripciones reales.
export function CreatorStatsView({ s }: { s: CreatorStatsData }) {
  const [range, setRange] = useState<"dia" | "mes">("dia");
  const month = s.monthly[s.monthly.length - 1];
  const totalNet = s.monthly.reduce((a, m) => a + Number(m.net), 0);
  const hasSales = s.monthly.some((m) => m.n > 0);
  const hasMoves = s.monthly.some((m) => m.new > 0 || m.lost > 0);
  const plans = s.by_plan.filter((p) => p.n > 0);

  const revenue =
    range === "dia"
      ? s.daily.map((d) => ({ label: dayLabel(d.d).short, tip: dayLabel(d.d).long, value: Number(d.net), detail: `${d.n} ${d.n === 1 ? "pago" : "pagos"}` }))
      : s.monthly.map((m) => ({ label: monthLabel(m.m).short, tip: monthLabel(m.m).long, value: Number(m.net), detail: `${m.n} ${m.n === 1 ? "pago" : "pagos"}` }));

  return (
    <>
      <div className="stat-strip">
        <div><b>{s.active}</b><small>Suscriptores activos</small></div>
        <div><b>{usd(Number(month?.net ?? 0))}</b><small>Ganado este mes</small></div>
        <div><b>{month?.new ?? 0}</b><small>Altas este mes</small></div>
        <div><b>{usd(totalNet)}</b><small>Ganado en 12 meses</small></div>
      </div>
      <div className="chart-grid">
        <div className="wide">
          <ChartCard title="Lo que ganas (ya sin comisión)" value={<Segmented value={range} onChange={setRange} options={[{ v: "dia", label: "30 días" }, { v: "mes", label: "12 meses" }]} />}>
            {hasSales ? (
              <BarChart data={revenue} />
            ) : (
              <EmptyChart>Aún no hay pagos. Cuando entre el primero, aquí verás lo que ganas cada día y cada mes.</EmptyChart>
            )}
          </ChartCard>
        </div>
        <ChartCard title="Altas y bajas por mes" note="Altas: suscripciones nuevas. Bajas: suscripciones que terminaron.">
          {hasMoves ? (
            <UpDownChart data={s.monthly.map((m) => ({ label: monthLabel(m.m).short, tip: monthLabel(m.m).long, up: m.new, down: m.lost }))} />
          ) : (
            <EmptyChart>Todavía no hay suscriptores. Comparte tu página para recibir los primeros.</EmptyChart>
          )}
        </ChartCard>
        <ChartCard title="Ventas por plan" note="Total cobrado por cada plan.">
          {plans.length ? (
            <RankBars items={plans.map((p) => ({ label: p.name, value: Number(p.gross), sub: `${p.n} ${p.n === 1 ? "pago" : "pagos"}` }))} />
          ) : (
            <EmptyChart>Aquí verás qué plan se vende más.</EmptyChart>
          )}
        </ChartCard>
      </div>
    </>
  );
}

export default function CreatorStats({ userId }: { userId: string }) {
  const [s, setS] = useState<CreatorStatsData | null>(null);
  useEffect(() => {
    if (!supabase) return;
    const sb = supabase;
    (async () => {
      const { data: c } = await sb.from("creators").select("id").eq("profile_id", userId).maybeSingle();
      const id = (c as { id: string } | null)?.id;
      if (!id) return;
      const { data } = await sb.rpc("creator_stats", { p_creator: id });
      if (data) setS(data as CreatorStatsData);
    })();
  }, [userId]);
  if (!s) return null;
  return (
    <>
      <h3 className="panel-section-title">Mis números</h3>
      <CreatorStatsView s={s} />
    </>
  );
}
