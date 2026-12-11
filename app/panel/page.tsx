"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { supabase, isSupabaseReady } from "@/lib/supabaseClient";

export default function Panel() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!supabase) {
        setReady(true);
        return;
      }
      const { data } = await supabase.auth.getUser();
      if (mounted) {
        setEmail(data.user?.email ?? null);
        setReady(true);
      }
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
          <>
            <div className="demo-banner">
              Modo demo · conecta Supabase para ver tu sesión real.
            </div>
            <p className="hero-lead">
              Aquí verás tus suscripciones activas, fechas de renovación y accesos a
              los canales (Fases 2–3).
            </p>
          </>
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
            <div className="panel-cards">
              <div className="panel-card">
                <b>Suscripciones activas</b>
                <small>Próximamente (Fase 3)</small>
              </div>
              <div className="panel-card">
                <b>Renovaciones</b>
                <small>Próximamente (Fase 3)</small>
              </div>
              <div className="panel-card">
                <b>Accesos a canales</b>
                <small>Próximamente (Fase 5)</small>
              </div>
            </div>
            <button className="button button-light" onClick={signOut}>
              Cerrar sesión
            </button>
          </>
        )}
      </main>
    </>
  );
}
