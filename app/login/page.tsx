"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import { supabase, isSupabaseReady } from "@/lib/supabaseClient";
import Icon from "@/components/Icon";

// Mensajes de Supabase (en inglés) a español claro.
function esError(m: string) {
  const t = m.toLowerCase();
  if (t.includes("invalid login credentials")) return "Correo o contraseña incorrectos.";
  if (t.includes("already registered") || t.includes("already been registered")) return "Ese correo ya tiene cuenta. Inicia sesión.";
  if (t.includes("password should be at least") || t.includes("weak")) return "La contraseña debe tener al menos 6 caracteres.";
  if (t.includes("email not confirmed")) return "Tu correo aún no está confirmado. Escríbenos y lo activamos.";
  if (t.includes("not authorized") || t.includes("rate limit") || t.includes("over_email_send_rate_limit"))
    return "No pudimos enviar el correo en este momento. Escríbenos por Telegram o WhatsApp y te ayudamos.";
  if (t.includes("invalid") && t.includes("email")) return "Ese correo no es válido.";
  return m;
}

function nextPath(fallback: string) {
  const n = new URLSearchParams(window.location.search).get("next");
  // Solo rutas internas, nunca otro sitio.
  return n && n.startsWith("/") && !n.startsWith("//") ? n : fallback;
}

export default function Login() {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [name, setName] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [creator, setCreator] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.get("modo") === "registro") setMode("up");
    if (q.get("creadora") === "1") {
      setMode("up");
      setCreator(true);
    }
  }, []);

  async function forgot() {
    setMsg(null);
    if (!supabase) return;
    if (!email) {
      setMsg("Escribe tu correo arriba y vuelve a pulsar “¿Olvidaste tu contraseña?”.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/restablecer`,
    });
    setMsg(
      error
        ? esError(error.message)
        : "Si el correo tiene cuenta, te enviamos un enlace para crear una contraseña nueva. Si no llega en 10 minutos, escríbenos y te mandamos el enlace directo."
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!supabase) {
      setMsg("Supabase aún no está conectado. Agrega las llaves en .env.local.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "up") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: pw,
          options: {
            data: { display_name: name, wants_creator: creator },
            emailRedirectTo: `${window.location.origin}/panel${creator ? "?creadora=1" : ""}`,
          },
        });
        if (error) throw error;
        if (data.session) {
          router.push(creator ? "/panel?creadora=1" : nextPath("/panel"));
          return;
        }
        setMsg("Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password: pw,
        });
        if (error) throw error;
        router.push(nextPath("/panel"));
      }
    } catch (err) {
      setMsg(err instanceof Error ? esError(err.message) : "Ocurrió un error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap auth-wrap">
        <div className="section-kicker">{mode === "in" ? "ACCESO" : "CREAR CUENTA"}</div>
        <h2 className="inner-title">
          {mode === "in" ? (
            <>
              Iniciar <span className="gradient-text">sesión</span>
            </>
          ) : (
            <>
              Crear <span className="gradient-text">cuenta</span>
            </>
          )}
        </h2>
        {!isSupabaseReady && (
          <div className="demo-banner">
            Modo demo · conecta Supabase (.env.local) para activar el registro real.
          </div>
        )}
        <form className="auth-form" onSubmit={submit}>
          {mode === "up" && (
            <input
              className="auth-input"
              placeholder="Nombre"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <input
            className="auth-input"
            type="email"
            placeholder="Correo"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="auth-input"
            type="password"
            placeholder="Contraseña (mín. 6)"
            required
            minLength={6}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
          />
          {mode === "up" && (
            <label className="age-check" style={{ margin: 0 }}>
              <input type="checkbox" checked={creator} onChange={(e) => setCreator(e.target.checked)} />
              Quiero vender el acceso a mi Telegram
            </label>
          )}
          <button className="button button-primary" disabled={loading} type="submit">
            {loading ? "..." : mode === "in" ? "Entrar" : "Registrarme"} <Icon name="arrow" />
          </button>
        </form>
        {msg && <div className="auth-msg">{msg}</div>}
        {mode === "up" && (
          <p className="ce-hint" style={{ maxWidth: 420 }}>
            Al registrarte aceptas los términos de
            VYRA STUDIO.
          </p>
        )}
        <div className="auth-switch">
          {mode === "in" && (
            <>
              <button type="button" onClick={forgot}>
                ¿Olvidaste tu contraseña?
              </button>
              <br />
            </>
          )}
          {mode === "in" ? (
            <>
              ¿No tienes cuenta?{" "}
              <button type="button" onClick={() => setMode("up")}>
                Regístrate
              </button>
            </>
          ) : (
            <>
              ¿Ya tienes cuenta?{" "}
              <button type="button" onClick={() => setMode("in")}>
                Inicia sesión
              </button>
            </>
          )}
        </div>
      </main>
    </>
  );
}
