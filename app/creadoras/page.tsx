import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import EarningsCalc from "@/components/EarningsCalc";

export const metadata = { title: "Vende tu contenido con VYRA — Para creadoras" };

export default function Creadoras() {
  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">PARA CREADORAS</div>
        <h2 className="inner-title">
          Vende tu contenido <span className="gradient-text">exclusivo</span>
        </h2>
        <p className="hero-lead">
          Tu página, tus precios y tu canal privado. Nosotros cobramos a tus suscriptores en su
          moneda, entregamos el acceso, sacamos a quien deja de pagar y te pagamos tus ganancias.
        </p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/login?creadora=1">
            Crear mi cuenta de creadora <span>↗</span>
          </Link>
          <Link className="text-link" href="/servicios">
            Ver servicios de Studio y Management ↗
          </Link>
        </div>

        <div className="join-steps">
          <div><b>1</b><p>Crea tu cuenta y arma tu página: foto, descripción, fotos de muestra y redes.</p></div>
          <div><b>2</b><p>Pon tus planes: mensual, trimestral, VIP… tú eliges el precio.</p></div>
          <div><b>3</b><p>Verifica tu identidad (+18) y dinos a dónde depositarte. Es privado.</p></div>
          <div><b>4</b><p>VYRA te aprueba y compartes tu enlace. Cada suscriptor recibe su acceso al instante.</p></div>
        </div>

        <h3 className="panel-section-title">¿Cuánto puedes ganar?</h3>
        <EarningsCalc />

        <h3 className="panel-section-title">Qué hace VYRA por ti</h3>
        <div className="sub-list">
          <div className="sub-row"><div className="sub-main"><div className="sub-name">Cobro automático cada mes</div><div className="sub-meta">Tarjeta, en la moneda de cada comprador. Renovaciones y cancelaciones solas.</div></div></div>
          <div className="sub-row"><div className="sub-main"><div className="sub-name">Acceso privado por Telegram</div><div className="sub-meta">Invitación personal para cada suscriptor; sale solo cuando deja de pagar.</div></div></div>
          <div className="sub-row"><div className="sub-main"><div className="sub-name">Panel de ganancias</div><div className="sub-meta">Ves cada venta, tu parte y tu saldo por cobrar.</div></div></div>
          <div className="sub-row"><div className="sub-main"><div className="sub-name">Producción y gestión</div><div className="sub-meta">Edición, sesiones y manejo de tu perfil si lo necesitas.</div></div></div>
        </div>
      </main>
    </>
  );
}
