import Link from "next/link";

export const metadata = { title: "Explorar creadores — VYRA STUDIO" };

export default function Explorar() {
  return (
    <main className="section-wrap" style={{ padding: "120px 0 160px" }}>
      <div className="section-kicker">EXPLORAR</div>
      <h1 style={{ fontSize: "clamp(40px,6vw,64px)", margin: "18px 0 14px" }}>
        Descubre <span className="gradient-text">creadores</span>
      </h1>
      <p className="hero-lead">
        Aquí vivirá el catálogo de creadores y sus planes de suscripción
        (Fase 2). Próximamente: búsqueda, perfiles y pago en tu moneda.
      </p>
      <p style={{ marginTop: 30 }}>
        <Link className="button button-primary" href="/">
          Volver al inicio <span>↗</span>
        </Link>
      </p>
    </main>
  );
}
