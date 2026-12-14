"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { supabase } from "@/lib/supabaseClient";
import { authHeader } from "@/lib/access";
import Icon from "@/components/Icon";

// Página de pago de la PASARELA DE PRUEBA (hace el papel del formulario de
// Stripe). No cobra tarjetas reales.
type Session = {
  id: string;
  amount_usd: number;
  interval_days: number;
  status: string;
  creators: { display_name: string } | null;
};

export default function PagoPrueba({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [s, setS] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [exp, setExp] = useState("12/30");
  const [cvc, setCvc] = useState("123");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return setLoading(false);
    supabase
      .from("checkout_sessions")
      .select("id, amount_usd, interval_days, status, creators(display_name)")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        setS((data as unknown as Session) ?? null);
        setLoading(false);
      });
  }, [id]);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = await fetch("/api/payments/sandbox/charge", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify({ checkoutId: id, card, exp, cvc, name }),
    });
    const j = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok) {
      setBusy(false);
      return setMsg(j.error ?? "No se pudo procesar el pago.");
    }
    router.push(`/pago/resultado?c=${id}`);
  }

  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">PAGO SEGURO</div>
        <h2 className="inner-title">
          Completa tu <span className="gradient-text">pago</span>
        </h2>
        <div className="test-banner">
          MODO PRUEBA · no se cobra dinero real. Tarjeta que aprueba: 4242 4242 4242 4242 ·
          tarjeta que rechaza: 4000 0000 0000 0002.
        </div>
        {loading && <p className="hero-lead">Cargando…</p>}
        {!loading && !s && <p className="hero-lead">No encontramos este pago (¿iniciaste sesión con la misma cuenta?).</p>}
        {s && s.status !== "open" && (
          <p className="hero-lead">
            Este pago ya se procesó.{" "}
            <a className="under-link" href={`/pago/resultado?c=${id}`}>Ver resultado <Icon name="arrow" /></a>
          </p>
        )}
        {s && s.status === "open" && (
          <form className="pay-card" onSubmit={pay}>
            <div className="pay-total">
              <span>{s.creators?.display_name ?? "Suscripción"}</span>
              <span>${Number(s.amount_usd).toFixed(2)} USD</span>
            </div>
            <div className="ce-hint">Suscripción de {s.interval_days} días · se renueva sola hasta que la canceles.</div>
            <input className="auth-input" placeholder="Nombre en la tarjeta" value={name} onChange={(e) => setName(e.target.value)} />
            <input className="auth-input" inputMode="numeric" placeholder="Número de tarjeta" value={card} onChange={(e) => setCard(e.target.value)} />
            <div className="pay-row">
              <input className="auth-input" placeholder="MM/AA" value={exp} onChange={(e) => setExp(e.target.value)} />
              <input className="auth-input" placeholder="CVC" value={cvc} onChange={(e) => setCvc(e.target.value)} />
            </div>
            <button className="button button-primary" disabled={busy} type="submit">
              {busy ? "Procesando…" : `Pagar $${Number(s.amount_usd).toFixed(2)}`} <Icon name="arrow" />
            </button>
            {msg && <div className="auth-msg">{msg}</div>}
          </form>
        )}
      </main>
    </>
  );
}
