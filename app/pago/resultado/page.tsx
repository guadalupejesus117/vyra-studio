"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { supabase } from "@/lib/supabaseClient";
import { fetchMyAccess } from "@/lib/access";
import Icon from "@/components/Icon";

type CS = { status: string; amount_usd: number; creator_id: string; creators: { display_name: string; username: string } | null };

function Result() {
  const c = useSearchParams().get("c") ?? "";
  const [cs, setCs] = useState<CS | null>(null);
  const [tries, setTries] = useState(0);
  const [access, setAccess] = useState<{ link: string; personal: boolean } | null>(null);

  useEffect(() => {
    if (!supabase || !c) return;
    let on = true;
    // El procesador avisa por webhook; mientras tanto consultamos cada 2 s.
    const tick = async () => {
      const { data } = await supabase!
        .from("checkout_sessions")
        .select("status, amount_usd, creator_id, creators(username, display_name)")
        .eq("id", c)
        .maybeSingle();
      if (!on) return;
      const row = data as unknown as CS | null;
      setCs(row);
      if (row?.status === "paid") {
        setAccess(await fetchMyAccess(row.creator_id));
      } else if (row?.status === "open") {
        setTries((t) => t + 1);
        setTimeout(tick, 2000);
      }
    };
    tick();
    return () => {
      on = false;
    };
  }, [c]);

  const name = cs?.creators?.display_name ?? "el creador";
  return (
    <>
      {(!cs || cs.status === "open") && (
        <p className="hero-lead">
          Esperando la confirmación del procesador de pagos…{tries > 15 && " Puede tardar unos minutos; te llegará a tu panel."}
        </p>
      )}
      {cs?.status === "paid" && (
        <div className="access-box">
          <div className="access-title"><Icon name="check" /> Pago aprobado · ${Number(cs.amount_usd).toFixed(2)} USD</div>
          <div className="access-sub">Tu suscripción a {name} está activa.</div>
          {access ? (
            <a className="button button-primary" href={access.link} target="_blank" rel="noreferrer">
              {access.personal ? "Entrar con mi invitación de Telegram" : "Abrir canal de Telegram"} <Icon name="arrow" />
            </a>
          ) : (
            <div className="access-sub">El creador aún está configurando su canal privado.</div>
          )}
          <Link className="under-link" href="/panel">Ir a mis suscripciones <Icon name="arrow" /></Link>
        </div>
      )}
      {cs?.status === "failed" && (
        <p className="hero-lead">
          El pago fue rechazado. No se hizo ningún cargo.{" "}
          {cs.creators && (
            <Link className="under-link" href={`/creador/${cs.creators.username}`}>Intentar de nuevo <Icon name="arrow" /></Link>
          )}
        </p>
      )}
    </>
  );
}

export default function Resultado() {
  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">PAGO</div>
        <h2 className="inner-title">
          Resultado del <span className="gradient-text">pago</span>
        </h2>
        <Suspense fallback={<p className="hero-lead">Cargando…</p>}>
          <Result />
        </Suspense>
      </main>
    </>
  );
}
