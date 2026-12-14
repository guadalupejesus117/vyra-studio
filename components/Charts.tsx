"use client";

import { useState, type ReactNode } from "react";

// Gráficas ligeras en HTML/CSS (sin librerías). Una sola serie por gráfica,
// eje en cero, cuadrícula tenue, tooltip al pasar el dedo o el mouse.

export const usd = (n: number) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p;
}

function tipPos(i: number, n: number) {
  const x = (i + 0.5) / n;
  const shift = x < 0.2 ? "0%" : x > 0.8 ? "-100%" : "-50%";
  return { left: `${x * 100}%`, transform: `translateX(${shift})` };
}

export function ChartCard({ title, value, note, children }: { title: string; value?: ReactNode; note?: ReactNode; children: ReactNode }) {
  return (
    <section className="chart-card">
      <header className="chart-head">
        <h4>{title}</h4>
        {value != null && <div className="chart-value">{value}</div>}
        {note && <p className="chart-note">{note}</p>}
      </header>
      {children}
    </section>
  );
}

export function EmptyChart({ children }: { children: ReactNode }) {
  return <div className="chart-empty">{children}</div>;
}

export type BarDatum = { label: string; tip: string; value: number; detail?: string };

export function BarChart({ data, format = usd, height = 170, tone = "pink" }: { data: BarDatum[]; format?: (n: number) => string; height?: number; tone?: "pink" | "blue" }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => d.value), 0));
  const ticks = [max, max / 2, 0];
  const every = Math.ceil(data.length / 6);
  const h = hover != null ? data[hover] : null;
  return (
    <div className="bc" style={{ height }} onMouseLeave={() => setHover(null)}>
      <div className="bc-y">{ticks.map((t) => <span key={t}>{format(t)}</span>)}</div>
      <div className="bc-plot">
        {ticks.map((t) => <i key={t} className="bc-grid" style={{ bottom: `calc(20px + (100% - 20px) * ${t / max})` }} />)}
        <div className="bc-bars">
          {data.map((d, i) => (
            <button
              type="button"
              key={d.label + i}
              className={`bc-col${hover === i ? " on" : ""}`}
              onMouseEnter={() => setHover(i)}
              onFocus={() => setHover(i)}
              onClick={() => setHover(i)}
              aria-label={`${d.tip}: ${format(d.value)}${d.detail ? `, ${d.detail}` : ""}`}
            >
              <span className={`bc-bar tone-${tone}`} style={{ height: d.value > 0 ? `max(3px, ${(d.value / max) * 100}%)` : 0 }} />
              <span className="bc-x">{i % every === 0 || i === data.length - 1 ? d.label : ""}</span>
            </button>
          ))}
        </div>
        {h && (
          <div className="bc-tip" style={tipPos(hover!, data.length)}>
            <b>{format(h.value)}</b>
            <small>{h.tip}{h.detail ? ` · ${h.detail}` : ""}</small>
          </div>
        )}
      </div>
    </div>
  );
}

export type DivDatum = { label: string; tip: string; up: number; down: number };

// Altas (arriba) y bajas (abajo) desde una misma línea base.
export function UpDownChart({ data, height = 170 }: { data: DivDatum[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = niceMax(Math.max(...data.map((d) => Math.max(d.up, d.down)), 0));
  const every = Math.ceil(data.length / 6);
  const h = hover != null ? data[hover] : null;
  return (
    <>
      <div className="legend">
        <span><i className="sw tone-blue" />Altas</span>
        <span><i className="sw tone-orange" />Bajas</span>
      </div>
      <div className="bc ud" style={{ height }} onMouseLeave={() => setHover(null)}>
        <div className="bc-y"><span>{max}</span><span>0</span><span>{max}</span></div>
        <div className="bc-plot">
          <i className="bc-grid base" style={{ bottom: "calc(20px + (100% - 20px) * 0.5)" }} />
          <div className="bc-bars">
            {data.map((d, i) => (
              <button
                type="button"
                key={d.label + i}
                className={`bc-col${hover === i ? " on" : ""}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onClick={() => setHover(i)}
                aria-label={`${d.tip}: ${d.up} altas, ${d.down} bajas`}
              >
                <span className="ud-half up"><span className="bc-bar tone-blue" style={{ height: d.up ? `max(3px, ${(d.up / max) * 100}%)` : 0 }} /></span>
                <span className="ud-half down"><span className="bc-bar tone-orange" style={{ height: d.down ? `max(3px, ${(d.down / max) * 100}%)` : 0 }} /></span>
                <span className="bc-x">{i % every === 0 || i === data.length - 1 ? d.label : ""}</span>
              </button>
            ))}
          </div>
          {h && (
            <div className="bc-tip" style={tipPos(hover!, data.length)}>
              <b>{h.up} altas · {h.down} bajas</b>
              <small>{h.tip}</small>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

// Lista con barras horizontales (ventas por plan, saldos por pagar).
export function RankBars({ items, format = usd }: { items: { label: string; value: number; sub?: string }[]; format?: (n: number) => string }) {
  const max = Math.max(...items.map((i) => i.value), 0) || 1;
  return (
    <div className="rank">
      {items.map((it) => (
        <div className="rank-row" key={it.label}>
          <div className="rank-top">
            <span>{it.label}</span>
            <b>{format(it.value)}</b>
          </div>
          <div className="rank-track"><span className="rank-bar" style={{ width: `${(it.value / max) * 100}%` }} /></div>
          {it.sub && <small>{it.sub}</small>}
        </div>
      ))}
    </div>
  );
}

export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="seg" role="tablist">
      {options.map((o) => (
        <button key={o.v} type="button" role="tab" aria-selected={value === o.v} className={value === o.v ? "on" : ""} onClick={() => onChange(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export const dayLabel = (d: string) => {
  const [, m, dd] = d.split("-").map(Number);
  return { short: String(dd), long: `${dd} ${MESES[m - 1]}` };
};
export const monthLabel = (m: string) => {
  const [y, mm] = m.split("-").map(Number);
  return { short: MESES[mm - 1], long: `${MESES[mm - 1]} ${y}` };
};
