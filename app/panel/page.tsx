"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import CreatorEditor from "@/components/CreatorEditor";
import { supabase, isSupabaseReady } from "@/lib/supabaseClient";

type SubRow = {
  id: string;
  status: string;
  ends_at: string;
  creators: {
    username: string;
    display_name: string;
    telegram_channel: string | null;
  } | null;
  plans: { name: string; price_usd: number } | null;
};

function isActive(s: SubRow) {
  return s.status === "active" && new Date(s.ends_at).getTime() > Date.now();
}

function fmt(d: string) {
  return new Date(d).toLocaleDateString("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function telegramHref(ch: string) {
  if (ch.startsWith("http")) return ch;
  return `https://t.me/${ch.replace(/^@/, "")}`;
}

export default function Panel() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!supabase) {
        setReady(true);
        return;
      }
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id ?? null;
      if (!mounted) return;
      setEmail(data.user?.email ?? null);
      if (uid) {
        const { data: rows } = await supabase
          .from("subscriptions")
          .select(
            "id, status, ends_at, creators(username, display_name, telegram_channel), plans(name, price_usd)"
          )
          .eq("user_id", uid)
          .order("ends_at", { ascending: false });
        if (mounted) setSubs((rows as unknown as SubRow[]) ?? []);
      }
      if (mounted) setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  async function signOut() {
    if (supabase) await supabase.auth.signOut();
    router.push("/");
  }

  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">PANEL</div>
        <h2 className="inner-title">
          Tu <span className="gradient-text">panel</span>
        </h2>

        {!isSupabaseReady && (
          <div className="demo-banner">
            Modo demo · conecta Supabase para ver tu sesión real.
          </div>
        )}

        {ready && isSupabaseReady && !email && (
          <p className="hero-lead">
            No has iniciado sesión.{" "}
            <Link className="under-link" href="/login">
              Inicia sesión ↗
            </Link>
          </p>
        )}

        {email && (
          <>
            <p className="hero-lead">
              Sesión activa: <b>{email}</b>
            </p>

            <h3 className="panel-section-title">Mis suscripciones</h3>

            {!ready && <p className="hero-lead">Cargando…</p>}

            {ready && subs.length === 0 && (
              <div className="panel-empty">
                Aún no tienes suscripciones.{" "}
                <Link className="under-link" href="/explorar">
                  Explorar creadores ↗
                </Link>
              </div>
            )}

            {subs.length > 0 && (
              <div className="sub-list">
                {subs.map((s) => {
                  const active = isActive(s);
                  const name = s.creators?.display_name ?? "Creador";
                  const uname = s.creators?.username ?? "";
                  const tg = s.creators?.telegram_channel ?? null;
                  return (
                    <div className="sub-row" key={s.id}>
                      <div className="sub-main">
                        <div className="sub-name">{name}</div>
                        <div className="sub-meta">
                          {active ? "Vence" : "Venció"} el {fmt(s.ends_at)} · $
                          {s.plans?.price_usd ?? 5}/mes
                        </div>
                      </div>
                      <div className="sub-actions">
                        <span className={`sub-badge ${active ? "ok" : "off"}`}>
                          {active ? "Activa" : "Caducada"}
                        </span>
                        {active && tg ? (
                          <a
                            className="button button-light"
                            href={telegramHref(tg)}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Telegram ↗
                          </a>
                        ) : (
                          <Link
                            className="button button-light"
                            href={`/creador/${uname}`}
                          >
                            {active ? "Ver" : "Renovar"} ↗
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <h3 className="panel-section-title">Mi perfil de creador</h3>
            <p className="ce-intro">
              Crea tu página pública, pon tu precio y tu canal de Telegram.
              Aparecerás en el catálogo de inmediato.
            </p>
            <CreatorEditor />

            <button className="button button-light signout-btn" onClick={signOut}>
              Cerrar sesión
            </button>
          </>
        )}
      </main>
    </>
  );
}
