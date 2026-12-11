import Link from "next/link";

export const metadata = { title: "Panel — VYRA STUDIO" };

export default function Panel() {
  return (
    <main className="section-wrap" style={{ padding: "120px 0 160px" }}>
      <div className="section-kicker">PANEL</div>
      <h1 style={{ fontSize: "clamp(40px,6vw,60px)", margin: "18px 0 14px" }}>
        Tu <span className="gradient-text">panel</span>
      </h1>
      <p className="hero-lead">
        Aquí irán: suscripciones activas, fecha de renovación y acceso a los
        canales (usuario), e ingresos y suscriptores (creador). Fase 2–3.
      </p>
      <p style={{ marginTop: 30 }}>
        <Link className="button button-primary" href="/">
          Volver al inicio <span>↗</span>
        </Link>
      </p>
    </main>
  );
}
