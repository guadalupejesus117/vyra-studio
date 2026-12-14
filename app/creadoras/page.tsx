import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import EarningsCalc from "@/components/EarningsCalc";
import LazyScene from "@/components/LazyScene";
import Showcase from "@/components/Showcase";
import Icon from "@/components/Icon";

export const metadata = { title: "Vende tu contenido con VYRA — Para creadoras" };

export default function Creadoras() {
  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap creadoras-main">
        <LazyScene colors={["#ff70bc", "#ffc1e1"]} className="creadoras-scene" />
        <div className="section-kicker">PARA CREADORAS · AGENCIA VYRA</div>
        <h2 className="inner-title">
          Crece y vende <span className="gradient-text">con tu propio equipo</span>
        </h2>
        <p className="hero-lead">
          Editamos tus videos, manejamos tus redes y te armamos tu página de suscripciones. Cobramos a
          tus fans en su moneda, entregamos el acceso a tu canal y lo tuyo te llega directo a tu cuenta.
        </p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/login?creadora=1">
            Crear mi cuenta de creadora <Icon name="arrow" />
          </Link>
          <Link className="text-link" href="/servicios">
            Ver servicios de Studio y Management <Icon name="arrow" />
          </Link>
        </div>

        <div className="join-steps">
          <div><b>1</b><p>Crea tu cuenta y arma tu página: foto, descripción, fotos de muestra y redes.</p></div>
          <div><b>2</b><p>Pon tus planes: mensual, trimestral, VIP… tú eliges el precio.</p></div>
          <div><b>3</b><p>Verifica tu identidad y conecta tu cuenta de cobro (Stripe, PayPal o cripto). Es privado.</p></div>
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
        <Showcase inner />
      </main>
    </>
  );
}
