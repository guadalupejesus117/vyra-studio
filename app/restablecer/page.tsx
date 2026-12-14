"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { supabase } from "@/lib/supabaseClient";
import Icon from "@/components/Icon";

// Llega aquí desde el correo de "recuperar contraseña" o de invitación.
// Supabase abre la sesión con el enlace; aquí se define la contraseña nueva.
export default function Restablecer() {
  const router = useRouter();
  const [hasSession, setHasSession] = useState<boolean | null>(null);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setHasSession(false);
      return;
    }
    const sb = supabase;
    const check = () => sb.auth.getSession().then(({ data }) => setHasSession(!!data.session));
    check();
    const { data: sub } = sb.auth.onAuthStateChange(() => check());
    return () => sub.subscription.unsubscribe();
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    if (pw.length < 6) return setMsg("La contraseña debe tener al menos 6 caracteres.");
    if (pw !== pw2) return setMsg("Las contraseñas no coinciden.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setMsg(error.message);
    router.push("/panel");
  }

  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap auth-wrap">
        <div className="section-kicker">CONTRASEÑA</div>
        <h2 className="inner-title">
          Crea tu <span className="gradient-text">contraseña</span>
        </h2>
        {hasSession === false && (
          <p className="hero-lead">
            Abre esta página desde el enlace que te llegó por correo. Si caducó, pide uno
            nuevo en “¿Olvidaste tu contraseña?”.
          </p>
        )}
        {hasSession && (
          <form className="auth-form" onSubmit={save}>
            <input
              className="auth-input"
              type="password"
              placeholder="Contraseña nueva (mín. 6)"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
            />
            <input
              className="auth-input"
              type="password"
              placeholder="Repite la contraseña"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
            />
            <button className="button button-primary" disabled={busy} type="submit">
              {busy ? "Guardando…" : "Guardar y entrar"} <Icon name="arrow" />
            </button>
          </form>
        )}
        {msg && <div className="auth-msg">{msg}</div>}
      </main>
    </>
  );
}
