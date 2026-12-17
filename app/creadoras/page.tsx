import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import EarningsCalc from "@/components/EarningsCalc";
import LazyScene from "@/components/LazyScene";
import Showcase from "@/components/Showcase";
import Icon from "@/components/Icon";
import { paymentOptions } from "@/lib/server/payments";

export const metadata = { title: "Vende el acceso a tu Telegram con VYRA" };

export default function Creadoras() {
  // El texto dice lo que de verdad está encendido: si hoy solo hay cripto, no
  // se promete tarjeta ni renovación automática.
  const pay = paymentOptions("general");
  const cobro = pay.card
    ? "Tarjeta o cripto, en la moneda de cada comprador. Renovaciones y cancelaciones solas."
    : "Hoy en cripto (USDT y otras monedas); la tarjeta se activa pronto. Cada pago da acceso por el periodo del plan y el comprador renueva desde tu página.";
  const payout = pay.card ? "Stripe, PayPal o cripto" : "transferencia, PayPal o cripto USDT";
  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap creadoras-main">
        <LazyScene colors={["#ff70bc", "#ffc1e1"]} className="creadoras-scene" />
        <div className="section-kicker">VENDE TU TELEGRAM · VYRA</div>
        <h2 className="inner-title">
          Vende el acceso a tu <span className="gradient-text">Telegram privado</span>
        </h2>
        <p className="hero-lead">
          Armas una página con unas fotos para presentarte, tus redes y tus precios. Quien paga entra solo a
          tu canal o grupo con nuestro bot, y sale solo cuando se le acaba la suscripción. Tu contenido se
          queda en tu Telegram: aquí no lo subes.
        </p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/login?creadora=1">
            Crear mi página gratis <Icon name="arrow" />
          </Link>
          <Link className="text-link" href="/servicios">
            Ver bots, administración y edición <Icon name="arrow" />
          </Link>
        </div>

        <div className="join-steps">
          <div><b>1</b><p>Arma tu página: foto, unas fotos de presentación, tus redes y una descripción. La ves en vivo.</p></div>
          <div><b>2</b><p>Conecta tu Telegram y pon tus precios: mensual, trimestral, VIP… tú decides.</p></div>
          <div><b>3</b><p>Verifica tu identidad y elige cómo te pagamos ({payout}). Es privado.</p></div>
          <div><b>4</b><p>VYRA te aprueba y compartes tu enlace. Cada comprador entra a tu Telegram al instante.</p></div>
        </div>

        <h3 className="panel-section-title">¿Cuánto puedes ganar?</h3>
        <EarningsCalc />

        <h3 className="panel-section-title">Qué hace VYRA por ti</h3>
        <div className="sub-list">
          <div className="sub-row"><div className="sub-main"><div className="sub-name">{pay.card ? "Cobro automático cada mes" : "Cobro seguro"}</div><div className="sub-meta">{cobro}</div></div></div>
          <div className="sub-row"><div className="sub-main"><div className="sub-name">Bot que cuida tu Telegram</div><div className="sub-meta">Invitación personal de un solo uso para cada comprador; sale solo cuando deja de pagar.</div></div></div>
          <div className="sub-row"><div className="sub-main"><div className="sub-name">Panel de ganancias</div><div className="sub-meta">Ves cada venta, tu parte y tu saldo por cobrar.</div></div></div>
          <div className="sub-row"><div className="sub-main"><div className="sub-name">Servicios si los quieres</div><div className="sub-meta">Administramos tu Telegram, agregamos bots y editamos tus videos (difuminado de rostros, recortes, edición).</div></div></div>
        </div>
        <Showcase inner />
      </main>
    </>
  );
}
