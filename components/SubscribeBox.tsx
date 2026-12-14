"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { fetchCreatorChannel, telegramHref } from "@/lib/access";

type Props = {
  creatorId: string;
  username: string;
  planId: string | null;
  planName: string;
  priceUsd: number;
  intervalDays: number;
};

type Sub = { id: string; status: string; ends_at: string };

function isActive(s: Sub | null): s is Sub {
  return !!s && s.status === "active" && new Date(s.ends_at).getTime() > Date.now();
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function SubscribeBox({
  creatorId,
  username,
  planId,
  planName,
  priceUsd,
  intervalDays,
}: Props) {
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [sub, setSub] = useState<Sub | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [telegramChannel, setTelegramChannel] = useState<string | null>(null);

  useEffect(() => {
    let on = true;
    (async () => {
      if (!supabase) {
        setChecking(false);
        return;
      }
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id ?? null;
      if (!on) return;
      setUserId(uid);
      if (uid) {
        const { data: s } = await supabase
          .from("subscriptions")
          .select("id, status, ends_at")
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
    fetchCreatorChannel(creatorId).then((ch) => {
      if (on) setTelegramChannel(ch);
    });
    return () => {
      on = false;
    };
  }, [active, creatorId]);

  async function subscribe() {
    if (!supabase) return;
    if (!userId) {
      router.push(`/login?next=/creador/${username}`);
      return;
    }
    if (!planId) {
      setMsg("Este creador aún no tiene un plan configurado.");
      return;
    }
    setBusy(true);
    setMsg(null);
    try {
      // Pago SIMULADO (demo). En la Fase 7, la activación la hará un webhook del
      // procesador de pago (+18) con service_role, no el navegador.
      const endsAt = new Date(Date.now() + intervalDays * 86400000).toISOString();
      const { data: upserted, error: e1 } = await supabase
        .from("subscriptions")
        .upsert(
          {
            user_id: userId,
            creator_id: creatorId,
            plan_id: planId,
            status: "active",
            started_at: new Date().toISOString(),
            ends_at: endsAt,
            auto_renew: true,
          },
          { onConflict: "user_id,creator_id" }
        )
        .select("id, status, ends_at")
        .single();
      if (e1) throw e1;
      const s = upserted as Sub;

      const { error: e2 } = await supabase.from("payments").insert({
        subscription_id: s.id,
        user_id: userId,
        amount_usd: priceUsd,
        currency: "USD",
        provider: "demo",
        status: "paid",
      });
      if (e2) throw e2;

      setSub(s);
      setMsg("¡Listo! Tu suscripción quedó activa (pago simulado).");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "No se pudo completar la suscripción.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="plan-card">
        <div>
          <div className="plan-name">{planName}</div>
          <div className="plan-sub">
            Acceso privado · se renueva cada {intervalDays} días
          </div>
        </div>
        <div className="plan-right">
          <div className="plan-price">
            ${priceUsd}
            <small>/mes</small>
          </div>
          {checking ? (
            <span className="button button-light">…</span>
          ) : active ? (
            <span className="sub-pill">✓ Suscrito</span>
          ) : (
            <button
              className="button button-primary"
              onClick={subscribe}
              disabled={busy}
            >
              {busy ? "Procesando…" : userId ? "Suscribirse" : "Entra para suscribirte"}{" "}
              <span>↗</span>
            </button>
          )}
        </div>
      </div>

      {active && (
        <div className="access-box">
          <div className="access-title">✓ Acceso activo</div>
          <div className="access-sub">Vence el {fmt(sub.ends_at)}.</div>
          {telegramChannel ? (
            <a
              className="button button-primary"
              href={telegramHref(telegramChannel)}
              target="_blank"
              rel="noreferrer"
            >
              Abrir canal de Telegram ↗
            </a>
          ) : (
            <div className="access-sub">
              El creador aún no configuró su canal de Telegram. Te avisaremos en cuanto
              esté listo.
            </div>
          )}
          <Link className="under-link" href="/panel">
            Ver mis suscripciones ↗
          </Link>
        </div>
      )}

      {!active && !checking && (
        <div className="profile-note">
          Pago <b>simulado</b> por ahora (demo). El cobro real en moneda local y la
          verificación de edad se conectan en la Fase 7.
        </div>
      )}

      {msg && <div className="auth-msg">{msg}</div>}
    </>
  );
}
