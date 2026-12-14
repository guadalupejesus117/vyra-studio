"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import CreatorEditor from "@/components/CreatorEditor";
import ServiceRequests from "@/components/ServiceRequests";
import { supabase, isSupabaseReady } from "@/lib/supabaseClient";
import { fetchMyAccess } from "@/lib/access";
import CreatorEarnings from "@/components/CreatorEarnings";
import { useSession } from "@/lib/useSession";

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
    await supabase.rpc("cancel_auto_renew", { p_sub: s.id });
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

        {session.ready && isSupabaseReady && !session.userId && (
          <p className="hero-lead">
            No has iniciado sesión.{" "}
            <Link className="under-link" href="/login?next=/panel">
              Inicia sesión ↗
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
                  Abrir panel de administración ↗
                </Link>
              </div>
            )}

            <h3 className="panel-section-title">Mis suscripciones</h3>

            {loadingSubs && <p className="hero-lead">Cargando…</p>}

            {!loadingSubs && subs.length === 0 && (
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
                            Telegram ↗
                          </a>
                        ) : (
                          <Link className="button button-light" href={`/creador/${uname}`}>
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
              Crea tu página pública, pon tu precio y tu canal de Telegram. VYRA revisa
              y aprueba tu perfil antes de que aparezca en el catálogo.
            </p>
            <CreatorEditor />

            <CreatorEarnings userId={session.userId} />

            <h3 className="panel-section-title">Servicios de Studio y Management</h3>
            <p className="ce-intro">
              Pide edición, producción o gestión de tu perfil. Verás aquí la respuesta y
              la cotización.{" "}
              <Link className="under-link" href="/servicios">
                Ver catálogo de servicios ↗
              </Link>
            </p>
            <ServiceRequests userId={session.userId} />

            <button className="button button-light signout-btn" onClick={signOut}>
              Cerrar sesión
            </button>
          </>
        )}
      </main>
    </>
  );
}
