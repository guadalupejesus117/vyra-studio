import Link from "next/link";

export const metadata = { title: "Iniciar sesión — VYRA STUDIO" };

export default function Login() {
  return (
    <main className="section-wrap" style={{ padding: "120px 0 160px", maxWidth: 460 }}>
      <div className="section-kicker">ACCESO</div>
      <h1 style={{ fontSize: "clamp(36px,6vw,52px)", margin: "18px 0 14px" }}>
        Iniciar <span className="gradient-text">sesión</span>
      </h1>
      <p className="hero-lead">
        El registro y el inicio de sesión reales se conectan con Supabase en la
        Fase 2. Esta es la pantalla base.
      </p>
      <p style={{ marginTop: 30 }}>
        <Link className="button button-light" href="/">
          Volver al inicio <span>↗</span>
        </Link>
      </p>
    </main>
  );
}
