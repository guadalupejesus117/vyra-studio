"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import CreatorStudio from "@/components/CreatorStudio";
import ServiceRequests from "@/components/ServiceRequests";
import { supabase, isSupabaseReady } from "@/lib/supabaseClient";
import { authHeader, fetchMyAccess } from "@/lib/access";
import CreatorEarnings from "@/components/CreatorEarnings";
import CreatorStats from "@/components/CreatorStats";
import { useSession } from "@/lib/useSession";
import Icon from "@/components/Icon";

type SubRow = {
  id: string;
  status: string;
  ends_at: string;
  auto_renew: boolean;
  provider: string | null;
  creator_id: string;
  creators: { username: string; display_name: string } | null;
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

export default function Panel() {
  const router = useRouter();
  const session = useSession();
  const [subs, setSubs] = useState<SubRow[]>([]);
  const [channels, setChannels] = useState<Record<string, { link: string; personal: boolean } | null>>({});
  const [reload, setReload] = useState(0);
  const [isCreator, setIsCreator] = useState<boolean | null>(null);
  const [showStudio, setShowStudio] = useState(false);
  const [creatorStatus, setCreatorStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!session.ready || !session.userId || !supabase) return;
    const wants =
      session.wantsCreator || new URLSearchParams(window.location.search).get("creadora") === "1";
    supabase
      .from("creators")
      .select("id")
      .eq("profile_id", session.userId)
      .maybeSingle()
      .then(({ data }) => {
        setIsCreator(Boolean(data) || session.role === "creator");
        if (data || wants || session.role === "creator") setShowStudio(true);
      });
  }, [session.ready, session.userId, session.role, session.wantsCreator]);
  const [loadingSubs, setLoadingSubs] = useState(true);

  useEffect(() => {
    if (!session.ready) return;
    const uid = session.userId;
    if (!supabase || !uid) {
      setLoadingSubs(false);
      return;
    }
    const sb = supabase;
    let on = true;
    (async () => {
      const { data: rows } = await sb
        .from("subscriptions")
        .select("id, status, ends_at, auto_renew, provider, creator_id, creators(username, display_name), plans(name, price_usd)")
        .eq("user_id", uid)
        .order("ends_at", { ascending: false });
      const list = (rows as unknown as SubRow[]) ?? [];
      if (!on) return;
      setSubs(list);
      setLoadingSubs(false);
      const entries = await Promise.all(
        list.filter(isActive).map(async (s) => [s.creator_id, await fetchMyAccess(s.creator_id)] as const)
      );
      if (on) setChannels(Object.fromEntries(entries));
    })();
    return () => {
      on = false;
    };
  }, [session.ready, session.userId, reload]);

  async function cancelRenew(s: SubRow) {
    if (!supabase) return;
    if (!confirm("¿Apagar la renovación automática? Conservas el acceso hasta la fecha de fin.")) return;
    const res = await fetch("/api/subscriptions/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(await authHeader()) },
      body: JSON.stringify({ subscriptionId: s.id }),
    });
    if (!res.ok) alert(((await res.json().catch(() => ({}))) as { error?: string }).error ?? "No se pudo cancelar.");
    if (s.provider === "ccbill") window.open("https://support.ccbill.com", "_blank");
    setReload((r) => r + 1);
  }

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

        {!session.ready && isSupabaseReady && <p className="hero-lead">Cargando tu panel…</p>}

        {session.ready && isSupabaseReady && !session.userId && (
          <p className="hero-lead">
            No has iniciado sesión.{" "}
            <Link className="under-link" href="/login?next=/panel">
              Inicia sesión <Icon name="arrow" />
            </Link>
          </p>
        )}

        {session.userId && (
          <>
            <p className="hero-lead">
              Sesión activa: <b>{session.email}</b>
            </p>

            {session.role === "admin" && (
              <div className="demo-banner">
                Eres administrador.{" "}
                <Link className="under-link" href="/admin">
                  Abrir panel de administración <Icon name="arrow" />
                </Link>
              </div>
            )}

            {showStudio ? (
              <>
                <h3 className="panel-section-title">Mi página de venta</h3>
                {/* Números y ganancias solo cuando la página ya está publicada; antes estorban. */}
                <CreatorStudio
                  userId={session.userId}
                  onStatus={setCreatorStatus}
                  afterStatus={
                    creatorStatus === "active" && (
                      <>
                        <CreatorStats userId={session.userId} />
                        <CreatorEarnings userId={session.userId} />
                        <h3 className="panel-section-title">Editar mi página</h3>
                      </>
                    )
                  }
                />

              </>
            ) : (
              isCreator === false && (
                <div className="panel-empty" style={{ margin: "26px 0" }}>
                  <b>¿Tienes un Telegram privado?</b> Arma tu página y vende el acceso; nuestro bot mete
                  a quien paga y saca a quien deja de pagar.{" "}
                  <button className="link-btn" onClick={() => setShowStudio(true)}>
                    Crear mi página de venta <Icon name="arrow" />
                  </button>
                </div>
              )
            )}

            <h3 className="panel-section-title" id="servicios">Servicios de Enlazo</h3>
            <p className="ce-intro">
              Bots y administración de Telegram, difuminado de rostros, recortes y edición de video. Elige el
              servicio, cuéntanos qué necesitas y te respondemos aquí con fecha y precio.{" "}
              <Link className="under-link" href="/servicios">
                Ver precios <Icon name="arrow" />
              </Link>
            </p>
            <ServiceRequests userId={session.userId} />

            <h3 className="panel-section-title">Mis suscripciones</h3>

            {loadingSubs && <p className="hero-lead">Cargando…</p>}

            {!loadingSubs && subs.length === 0 && (
              <div className="panel-empty">
                Aún no has comprado acceso a ningún Telegram.{" "}
                <Link className="under-link" href="/explorar">
                  Explorar creadores <Icon name="arrow" />
                </Link>
              </div>
            )}

            {subs.length > 0 && (
              <div className="sub-list">
                {subs.map((s) => {
                  const active = isActive(s);
                  const name = s.creators?.display_name ?? "Creador";
                  const uname = s.creators?.username ?? "";
                  const tg = channels[s.creator_id] ?? null;
                  return (
                    <div className="sub-row" key={s.id}>
                      <div className="sub-main">
                        <div className="sub-name">{name}</div>
                        <div className="sub-meta">
                          {active ? (s.auto_renew ? "Se renueva" : "Termina") : "Venció"} el{" "}
                          {fmt(s.ends_at)} · ${s.plans?.price_usd ?? 5}/mes
                          {active && s.auto_renew && (
                            <>
                              {" · "}
                              <button className="link-btn" onClick={() => cancelRenew(s)}>
                                Cancelar renovación
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="sub-actions">
                        <span className={`sub-badge ${active ? "ok" : "off"}`}>
                          {active ? "Activa" : "Caducada"}
                        </span>
                        {active && tg ? (
                          <a
                            className="button button-light"
                            href={tg.link}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Telegram <Icon name="arrow" />
                          </a>
                        ) : (
                          <Link className="button button-light" href={`/creador/${uname}`}>
                            {active ? "Ver" : "Renovar"} <Icon name="arrow" />
                          </Link>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <button className="button button-light signout-btn" onClick={signOut}>
              Cerrar sesión
            </button>
          </>
        )}
      </main>
    </>
  );
}
