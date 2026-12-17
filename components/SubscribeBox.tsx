"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabase } from "@/lib/lazySupabase";
import { authHeader, fetchMyAccess } from "@/lib/access";
import LocalPrice from "./LocalPrice";
import Icon from "@/components/Icon";

type PlanOpt = { id: string; name: string; description: string | null; priceUsd: number; intervalDays: number };
type Options = { card: { id: string; localCurrency: boolean } | null; crypto: { id: string } | null };
type Props = {
  creatorId: string;
  username: string;
  plans: PlanOpt[];
  adult?: boolean;
  options?: Options;
};

function periodLabel(d: number) {
  return d === 30 ? "/mes" : d === 90 ? "/3 meses" : d === 180 ? "/6 meses" : d === 365 ? "/año" : `/${d} días`;
}

type Sub = { id: string; status: string; ends_at: string; auto_renew: boolean; plan_id: string };

function isActive(s: Sub | null): s is Sub {
  return !!s && s.status === "active" && new Date(s.ends_at).getTime() > Date.now();
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" });
}

export default function SubscribeBox({ creatorId, username, plans, adult = false, options = { card: { id: "sandbox", localCurrency: false }, crypto: null } }: Props) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [sub, setSub] = useState<Sub | null>(null);
  const [age, setAge] = useState(false);
  const [method, setMethod] = useState<"card" | "crypto">(options.card ? "card" : "crypto");
  const noMethods = !options.card && !options.crypto;
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [access, setAccess] = useState<{ link: string; personal: boolean } | null>(null);

  useEffect(() => {
    let on = true;
    (async () => {
      const supabase = await getSupabase();
      if (!on) return;
      if (!supabase) return setChecking(false);
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id ?? null;
      if (!on) return;
      setUserId(uid);
      if (uid) {
        const { data: s } = await supabase
          .from("subscriptions")
          .select("id, status, ends_at, auto_renew, plan_id")
          .eq("user_id", uid)
          .eq("creator_id", creatorId)
          .maybeSingle();
        if (on) setSub((s as Sub) ?? null);
      }
      if (on) setChecking(false);
    })();
    return () => {
      on = false;
    };
  }, [creatorId]);

  const active = isActive(sub);

  useEffect(() => {
    if (!active) return;
    let on = true;
    fetchMyAccess(creatorId).then((a) => on && setAccess(a));
    return () => {
      on = false;
    };
  }, [active, creatorId]);

  async function subscribe(planId: string | null) {
    if (!(await getSupabase())) return;
    if (!userId) return router.push(`/login?modo=registro&next=/creador/${username}`);
    if (!planId) return setMsg("Este creador aún no tiene un plan configurado.");
    if (!age) return setMsg(adult ? "Confirma que eres mayor de 18 años y aceptas los Términos." : "Acepta los Términos para continuar.");
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(await authHeader()) },
        body: JSON.stringify({ planId, termsAccepted: true, ageConfirmed: adult, method }),
      });
      const j = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !j.url) throw new Error(j.error ?? "No se pudo iniciar el pago.");
      window.location.href = j.url; // a la página de pago del procesador
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "No se pudo iniciar el pago.");
      setBusy(false);
    }
  }

  return (
    <>
      {plans.length === 0 && <div className="panel-empty">Este creador aún no tiene planes.</div>}
      {!active && !checking && plans.length > 0 && !noMethods && (
        <div className="pay-methods" role="radiogroup" aria-label="Forma de pago">
          {options.card && (
            <button type="button" role="radio" aria-checked={method === "card"} className={`pay-method${method === "card" ? " on" : ""}`} onClick={() => setMethod("card")}>
              <b>Tarjeta</b>
              <small>{options.card.id === "sandbox" ? "Modo prueba: no se cobra" : options.card.localCurrency ? "Pagas en tu moneda" : "Tu banco convierte a tu moneda"}</small>
            </button>
          )}
          {options.crypto && (
            <button type="button" role="radio" aria-checked={method === "crypto"} className={`pay-method${method === "crypto" ? " on" : ""}`} onClick={() => setMethod("crypto")}>
              <b>Cripto</b>
              <small>USDT, BTC y más · pago por periodo</small>
            </button>
          )}
        </div>
      )}
      {!active && !checking && noMethods && plans.length > 0 && (
        <div className="panel-empty">Los pagos para esta creadora se activan muy pronto.</div>
      )}
      {!active && !checking && !noMethods && (
        <p className="pay-note">
          {method === "crypto"
            ? "Pagas el equivalente en cripto. Este pago cubre un periodo y no se renueva solo: cuando venza, vuelves a pagar."
            : options.card?.localCurrency
              ? "El precio está en dólares y se te cobra el equivalente en tu moneda. Se renueva solo; cancelas cuando quieras."
              : "El precio está en dólares; si tu tarjeta es de otro país, tu banco lo convierte a tu moneda. Se renueva solo; cancelas cuando quieras."}
        </p>
      )}

      <div className="plans-grid">
        {plans.map((p) => (
          <div className="plan-card" key={p.id}>
            <div>
              <div className="plan-name">{p.name}</div>
              <div className="plan-sub">
                {p.description || "Acceso a mi Telegram privado"} · se renueva cada {p.intervalDays} días
              </div>
              <LocalPrice usd={p.priceUsd} />
            </div>
            <div className="plan-right">
              <div className="plan-price">
                ${p.priceUsd}
                <small> USD{periodLabel(p.intervalDays)}</small>
              </div>
              {checking ? (
                <span className="button button-light">…</span>
              ) : active ? (
                sub?.plan_id === p.id ? <span className="sub-pill"><Icon name="check" size={13} /> Tu plan</span> : null
              ) : (
                <button className="button button-primary" onClick={() => subscribe(p.id)} disabled={busy || noMethods}>
                  {busy ? "Abriendo pago…" : userId ? (sub ? "Renovar" : "Pagar y entrar") : "Inicia sesión para entrar"} <Icon name="arrow" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {!active && !checking && userId && (
        <label className="age-check">
          <input type="checkbox" checked={age} onChange={(e) => setAge(e.target.checked)} />
          <span>
            {adult ? "Confirmo que soy mayor de 18 años y acepto los " : "Acepto los "}
            <Link href="/legal/terminos" target="_blank">Términos</Link> y la{" "}
            <Link href="/legal/reembolsos" target="_blank">Política de reembolsos</Link>.
          </span>
        </label>
      )}

      {active && (
        <div className="access-box">
          <div className="access-title"><Icon name="check" /> Acceso activo</div>
          <div className="access-sub">
            {sub.auto_renew ? "Se renueva" : "Termina"} el {fmt(sub.ends_at)}.
          </div>
          {access ? (
            <a className="button button-primary" href={access.link} target="_blank" rel="noreferrer">
              {access.personal ? "Entrar con mi invitación de Telegram" : "Abrir canal de Telegram"} <Icon name="arrow" />
            </a>
          ) : (
            <div className="access-sub">El creador aún está configurando su canal privado.</div>
          )}
          <Link className="under-link" href="/panel">
            Ver mis suscripciones <Icon name="arrow" />
          </Link>
        </div>
      )}

      {msg && <div className="auth-msg">{msg}</div>}
    </>
  );
}
