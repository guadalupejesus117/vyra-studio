"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { BarChart, ChartCard, EmptyChart, RankBars, Segmented, dayLabel, monthLabel, usd } from "@/components/Charts";

type AdminStatsData = {
  daily: { d: string; gross: number; commission: number }[];
  monthly: { m: string; gross: number; commission: number; creators: number; fans: number }[];
  totals: { gross: number; commission: number; n: number };
  active_subs: number;
  creators: number;
  fans: number;
  pending: { name: string; username: string; balance: number }[];
};

const int = (n: number) => String(Math.round(n));

// Gráficas del dueño: ventas, comisión, crecimiento y pagos pendientes a creadoras.
export default function AdminStats() {
  const [s, setS] = useState<AdminStatsData | null>(null);
  const [range, setRange] = useState<"dia" | "mes">("dia");
  const [measure, setMeasure] = useState<"commission" | "gross">("commission");
  const [growth, setGrowth] = useState<"creators" | "fans">("creators");

  useEffect(() => {
    if (!supabase) return;
    supabase.rpc("admin_stats").then(({ data }) => data && setS(data as AdminStatsData));
  }, []);
  if (!s) return null;

  const hasSales = Number(s.totals.n) > 0;
  const series =
    range === "dia"
      ? s.daily.map((d) => ({ label: dayLabel(d.d).short, tip: dayLabel(d.d).long, value: Number(d[measure]) }))
      : s.monthly.map((m) => ({ label: monthLabel(m.m).short, tip: monthLabel(m.m).long, value: Number(m[measure]) }));
  const hasGrowth = s.monthly.some((m) => m[growth] > 0);

  return (
    <>
      <div className="chart-grid">
        <div className="wide">
          <ChartCard
            title={measure === "commission" ? "Tu comisión" : "Ventas totales"}
            value={
              <span className="seg-pair">
                <Segmented value={measure} onChange={setMeasure} options={[{ v: "commission", label: "Comisión" }, { v: "gross", label: "Ventas" }]} />
                <Segmented value={range} onChange={setRange} options={[{ v: "dia", label: "30 días" }, { v: "mes", label: "12 meses" }]} />
              </span>
            }
          >
            {hasSales ? <BarChart data={series} /> : <EmptyChart>Aún no hay pagos aprobados. En cuanto entre el primero, aquí verás ventas y comisión por día y por mes.</EmptyChart>}
          </ChartCard>
        </div>
        <ChartCard
          title={growth === "creators" ? "Creadoras activas (acumulado)" : "Fans que han pagado (acumulado)"}
          value={<Segmented value={growth} onChange={setGrowth} options={[{ v: "creators", label: "Creadoras" }, { v: "fans", label: "Fans" }]} />}
          note={growth === "creators" ? `${s.creators} activas hoy` : `${s.fans} fans en total`}
        >
          {hasGrowth ? (
            <BarChart tone="blue" format={int} data={s.monthly.map((m) => ({ label: monthLabel(m.m).short, tip: monthLabel(m.m).long, value: m[growth] }))} />
          ) : (
            <EmptyChart>{growth === "creators" ? "Cuando apruebes a tus primeras creadoras, aquí verás cómo crece el equipo." : "Aquí verás cuántos fans han pagado al menos una vez."}</EmptyChart>
          )}
        </ChartCard>
        <ChartCard title="Pagos pendientes a creadoras" note="Saldo que ya ganaron y aún no les has pagado.">
          {s.pending.length ? (
            <RankBars items={s.pending.map((p) => ({ label: p.name, value: Number(p.balance), sub: `@${p.username}` }))} />
          ) : (
            <EmptyChart>No le debes nada a ninguna creadora.</EmptyChart>
          )}
        </ChartCard>
      </div>
    </>
  );
}
