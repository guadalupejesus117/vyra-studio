"use client";

import Link from "next/link";
import { useState } from "react";
import Showcase from "@/components/Showcase";
import Icon from "@/components/Icon";
import BrandMark from "@/components/BrandMark";
import LoopVideo from "@/components/LoopVideo";
import { EXAMPLES } from "@/lib/examples";
import { clip, face, img } from "@/lib/media";

const CAPTIONS = [
  ["Cortes,", "subtítulos", "y", "ritmo"],
  ["rostros", "difuminados", "si", "lo", "pides"],
  ["listo", "para", "publicar"],
];

const FAQ = [
  {
    q: "¿Tengo que subir mi contenido a Enlazo?",
    a: "No. En Enlazo solo subes unas cuantas fotos para presentarte y vender tu acceso. Tu contenido se queda en tu propio Telegram; nosotros nunca lo guardamos ni lo publicamos.",
  },
  {
    q: "¿Cómo entra la gente a mi Telegram?",
    a: "Paga en tu página y nuestro bot le manda al instante una invitación personal de un solo uso. Si alguien la comparte, no le sirve a nadie más.",
  },
  {
    q: "¿Qué pasa cuando alguien deja de pagar?",
    a: "Cuando su suscripción vence y no se renueva, el bot lo saca de tu canal o grupo automáticamente. Tú no tienes que revisar nada.",
  },
  {
    q: "¿Puedo contratar solo los bots o la edición, sin vender en Enlazo?",
    a: "Sí. Los servicios (bots y administración de Telegram, edición de video) se contratan por separado, seas creadora en Enlazo o no.",
  },
  {
    q: "¿Cómo me pagan?",
    a: "Tus compradores pagan con tarjeta o con cripto, viendo el precio en su moneda. Tú ves cada venta en tu panel y lo tuyo se deposita a tu cuenta.",
  },
  {
    q: "¿Quién ve mis documentos de identidad?",
    a: "Solo el equipo de Enlazo, para verificar que eres mayor de edad y dueña de tu cuenta. Se guardan en un archivo privado y nunca se publican.",
  },
];

const BOT_LOG: [string, string, string][] = [
  ["Pago recibido", "Plan mensual · $5 USD", "Invitación personal enviada"],
  ["Nuevo miembro", "Entró con su invitación", "Acceso hasta el 14 de enero"],
  ["Invitación reenviada", "Alguien intentó usarla otra vez", "Rechazada: es de un solo uso"],
  ["Suscripción vencida", "No renovó", "Retirado del canal"],
];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="v-header">
      <div className="v-header-in">
        <a className="brand" href="#inicio" aria-label="Enlazo Studio inicio">
          <BrandMark animated />
          <span>
            <span className="wordmark">enlazo <b>Studio</b></span>
          </span>
        </a>
        <nav className={`v-nav${open ? " open" : ""}`} aria-label="Navegación principal" onClick={() => setOpen(false)}>
          <a href="#pagina">Tu página</a>
          <a href="#telegram">Bots de Telegram</a>
          <a href="#edicion">Edición</a>
          <Link href="/servicios">Servicios y precios</Link>
          <Link className="v-nav-mobile" href="/login">
            Iniciar sesión
          </Link>
        </nav>
        <div className="v-header-actions">
          <Link className="v-link" href="/login">
            Iniciar sesión
          </Link>
          <Link className="v-btn v-btn-light v-btn-sm" href="/creadoras">
            Crear mi página
          </Link>
        </div>
        <button
          className="v-menu"
          type="button"
          aria-label={open ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </div>
    </header>
  );
}

export default function Home() {
  const fit = EXAMPLES[0];
  return (
    <div className="v-page">
      <Header />

      <main>
        {/* ---------- Portada ---------- */}
        <section className="v-hero v-wrap" id="inicio">
          <div className="v-hero-copy">
            <p className="v-eyebrow">Venta de acceso a Telegram y servicios para creadores</p>
            <h1 className="v-h1">
              Vende el acceso a tu <em>Telegram privado</em>. El bot hace el resto.
            </h1>
            <p className="v-lead">
              Armas tu página con unas fotos, tus redes y tus precios. Cuando alguien paga, nuestro bot lo
              mete a tu canal; cuando se le acaba la suscripción, lo saca. Si quieres, también administramos
              tu Telegram y editamos tus videos.
            </p>
            <div className="v-actions">
              <Link className="v-btn v-btn-accent" href="/creadoras">
                Crear mi página gratis <Icon name="arrow" />
              </Link>
              <Link className="v-btn v-btn-ghost" href="/servicios">
                Solo quiero un servicio
              </Link>
            </div>
            <ul className="v-checks">
              <li>
                <Icon name="check" size={14} /> Entrada y salida automática con bot
              </li>
              <li>
                <Icon name="check" size={14} /> Tus compradores pagan en su moneda
              </li>
              <li>
                <Icon name="check" size={14} /> Tu contenido se queda en tu Telegram
              </li>
            </ul>
          </div>

          <div className="v-hero-media" aria-hidden="true">
            <figure className="v-hm-main">
              <LoopVideo src={clip("gimbal")} label="Creadora grabando con su teléfono" />
              <figcaption className="v-pill">
                <Icon name="telegram" size={14} /> Acceso a Telegram privado
              </figcaption>
            </figure>
            <figure className="v-hm-side">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img("heroOficina", 520, 640)} alt="" />
            </figure>
            <div className="v-hm-card">
              <div className="v-hm-card-top">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={face("fit1", 120)} alt="" />
                <div>
                  <b>Tu página en Enlazo</b>
                  <small>/creador/tu-nombre</small>
                </div>
              </div>
              <div className="v-hm-plan">
                <span>Telegram privado · mensual</span>
                <b>$5 USD</b>
              </div>
              <small className="v-hm-local">Tu comprador lo ve en su moneda: ≈ $90 MXN</small>
              <span className="v-hm-btn">Pagar y entrar</span>
            </div>
          </div>
        </section>

        <div className="v-band">
          <div className="v-wrap v-band-in">
            <span>Página de venta</span>
            <i />
            <span>Bot de acceso</span>
            <i />
            <span>Canales y grupos de Telegram</span>
            <i />
            <span>Administración de Telegram</span>
            <i />
            <span>Edición de video</span>
          </div>
        </div>

        {/* ---------- 01 Página ---------- */}
        <section className="v-feature v-wrap" id="pagina">
          <div className="v-feature-media v-page-demo">
            <div className="v-browser">
              <div className="v-browser-bar">
                <i />
                <i />
                <i />
                <span>enlazo · /ejemplo/fitness</span>
              </div>
              <div className="v-browser-body">
                <div className="v-pd-cover" style={{ backgroundImage: `url(${img("fitCover", 900, 300)})` }} />
                <div className="v-pd-head">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={face("fit1", 160)} alt="" />
                  <div>
                    <b>Tu nombre aquí</b>
                    <small>Fitness · Página de ejemplo</small>
                  </div>
                </div>
                <div className="v-pd-gal">
                  {(["fit2", "fit3", "fit4"] as const).map((k) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={k} src={img(k, 260, 320)} alt="" loading="lazy" />
                  ))}
                </div>
                <div className="v-pd-plans">
                  {fit.plans.map((p) => (
                    <div key={p.name}>
                      <span>
                        <b>{p.name}</b>
                        <small>{p.detail}</small>
                      </span>
                      <em>${p.priceUsd} USD</em>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="v-feature-copy">
            <p className="v-num">01 · Tu página de venta</p>
            <h2 className="v-h2">
              Unas fotos, tus redes, <em>tu precio</em>. Listo.
            </h2>
            <p className="v-text">
              No subes tu contenido aquí. Subes unas cuantas fotos para presentarte, pones tus redes y
              decides cuánto cuesta entrar a tu Telegram. Lo armas tú misma desde tu panel, viendo cómo queda.
            </p>
            <ul className="v-list">
              <li>
                <b>Fotos de presentación</b>: las que tú quieras mostrar para vender tu acceso.
              </li>
              <li>
                <b>Todas tus redes</b> en un solo enlace: Instagram, TikTok, X y tu Telegram público.
              </li>
              <li>
                <b>Tú pones el precio</b> en dólares; cada comprador lo ve aproximado en su moneda.
              </li>
              <li>
                <b>Tarjeta o cripto</b>, con renovación mensual y un panel con cada venta y tu saldo.
              </li>
            </ul>
            <Link className="v-under" href="/ejemplo/fitness">
              Ver una página de ejemplo <Icon name="arrow" />
            </Link>
          </div>
        </section>

        {/* ---------- 02 Telegram ---------- */}
        <section className="v-feature v-feature-rev v-wrap" id="telegram">
          <div className="v-feature-media v-social">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="v-social-photo" src={img("socialFeed", 1000, 760)} alt="Persona revisando su teléfono" loading="lazy" />
            <div className="v-tg" aria-label="Ejemplo del registro del bot de Enlazo en un canal de Telegram">
              <div className="v-cal-head">
                <b className="v-tg-title">
                  <span className="v-tg-ava">
                    <Icon name="telegram" size={15} />
                  </span>
                  Bot de Enlazo · tu canal privado
                </b>
                <span className="v-tag">Ejemplo</span>
              </div>
              <ul className="v-tg-log">
                {BOT_LOG.map(([t, d, r], i) => (
                  <li key={t} className={i === 3 ? "out" : i === 2 ? "warn" : "in"}>
                    <span>
                      <b>{t}</b>
                      {d}
                    </span>
                    <em>{r}</em>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="v-feature-copy">
            <p className="v-num">02 · Bots y administración de Telegram</p>
            <h2 className="v-h2">
              El bot cuida la puerta de tu canal, <em>día y noche</em>.
            </h2>
            <p className="v-text">
              Conectamos un bot a tu canal o grupo de Telegram. Quien paga entra solo; a quien se le acaba
              la suscripción, sale solo. Y si no quieres ocuparte de nada, administramos tu Telegram por ti.
            </p>
            <ul className="v-list">
              <li>
                <b>Entrada automática</b> en cuanto se confirma el pago.
              </li>
              <li>
                <b>Salida automática</b> cuando la suscripción vence y no se renueva.
              </li>
              <li>
                <b>Invitaciones de un solo uso</b>, para que nadie reparta tu enlace.
              </li>
              <li>
                <b>Administración completa</b> si la quieres: publicamos, moderamos y respondemos con tu tono.
              </li>
            </ul>
            <Link className="v-under" href="/servicios#telegram">
              Ver servicios de Telegram <Icon name="arrow" />
            </Link>
          </div>
        </section>

        {/* ---------- 03 Edición ---------- */}
        <section className="v-feature v-wrap" id="edicion">
          <div className="v-feature-media v-phone-stage">
            <div className="v-phone">
              <LoopVideo src={clip("hablando")} label="Creadora hablando a la cámara con subtítulos animados" />
              <div className="v-caps" aria-hidden="true">
                {CAPTIONS.map((line, li) => (
                  <p key={li} style={{ animationDelay: `${li * 4}s` }}>
                    {line.map((w, wi) => (
                      <span key={wi} style={{ animationDelay: `${li * 4 + wi * 0.45}s` }}>
                        {w}
                      </span>
                    ))}
                  </p>
                ))}
              </div>
              <div className="v-phone-ui" aria-hidden="true">
                <i>
                  <Icon name="heart" size={16} />
                </i>
                <i>
                  <Icon name="chat" size={16} />
                </i>
                <i>
                  <Icon name="share" size={16} />
                </i>
              </div>
              <div className="v-phone-bar" aria-hidden="true">
                <b />
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="v-feature-back" src={img("editTimeline", 900, 640)} alt="" aria-hidden="true" />
          </div>
          <div className="v-feature-copy">
            <p className="v-num">03 · Edición de video</p>
            <h2 className="v-h2">
              Tu cara tapada, tus cortes hechos, <em>sin complicarte</em>.
            </h2>
            <p className="v-text">
              Nos mandas tus videos como salen del celular y te los regresamos listos. Para creadoras de
              Enlazo y para cualquier persona o marca que lo necesite.
            </p>
            <ul className="v-list">
              <li>
                <b>Rostros difuminados</b> o tapados, el tuyo o el de cualquiera que aparezca.
              </li>
              <li>
                <b>Recortes y cortes</b>: quitamos lo que sobra y lo dejamos en el largo que pidas.
              </li>
              <li>
                <b>Edición completa</b> con ritmo, subtítulos, color y audio limpio.
              </li>
              <li>
                <b>Formato para cada red</b>: vertical, cuadrado u horizontal.
              </li>
            </ul>
            <Link className="v-under" href="/servicios#studio">
              Ver precios de edición <Icon name="arrow" />
            </Link>
          </div>
        </section>

        <Showcase />

        {/* ---------- Servicios sueltos ---------- */}
        <section className="v-section v-wrap" id="servicios">
          <div className="v-head">
            <div>
              <p className="v-eyebrow">Servicios para cualquiera</p>
              <h2 className="v-h2">
                ¿Solo quieres <em>el servicio</em>?
              </h2>
            </div>
            <p className="v-text">
              No necesitas vender en Enlazo para contratarnos. Si ya tienes tu canal o tus videos, te ayudamos
              con lo que te falte.
            </p>
          </div>
          <div className="v-svc">
            <Link href="/servicios#telegram" className="v-svc-card">
              <Icon name="bolt" size={22} />
              <b>Bots y automatización</b>
              <p>Conectamos bots a tu Telegram: entrada al pagar, salida al vencer, mensajes de bienvenida.</p>
              <span>Ver precios <Icon name="arrow" size={15} /></span>
            </Link>
            <Link href="/servicios#telegram" className="v-svc-card">
              <Icon name="telegram" size={22} />
              <b>Administración de Telegram</b>
              <p>Llevamos tu canal o grupo por ti: publicaciones, moderación, miembros y privacidad.</p>
              <span>Ver precios <Icon name="arrow" size={15} /></span>
            </Link>
            <Link href="/servicios#studio" className="v-svc-card">
              <Icon name="film" size={22} />
              <b>Edición de video</b>
              <p>Difuminado de rostros, recortes, cortes y edición completa, por pieza o por paquete.</p>
              <span>Ver precios <Icon name="arrow" size={15} /></span>
            </Link>
          </div>
        </section>

        {/* ---------- Ejemplos ---------- */}
        <section className="v-section v-wrap" id="ejemplos">
          <div className="v-head">
            <div>
              <p className="v-eyebrow">Páginas de ejemplo</p>
              <h2 className="v-h2">
                Así podría verse <em>la tuya</em>.
              </h2>
            </div>
            <p className="v-text">
              Tres plantillas con estilos distintos. No son creadoras reales: las fotos son de bancos de
              imágenes con licencia libre, para que veas cómo luce una página completa.
            </p>
          </div>
          <div className="v-ex-grid">
            {EXAMPLES.map((e) => (
              <Link key={e.slug} href={`/ejemplo/${e.slug}`} className="v-ex">
                <span className="v-ex-img" style={{ backgroundImage: `url(${e.card})` }} />
                <span className="v-tag v-ex-tag">Ejemplo</span>
                <span className="v-ex-body">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {e.profile.avatarUrl && <img src={e.profile.avatarUrl} alt="" />}
                  <span>
                    <b>{e.label}</b>
                    <small>
                      {e.plans.length} {e.plans.length === 1 ? "plan" : "planes"} · desde ${Math.min(...e.plans.map((p) => p.priceUsd))} USD
                    </small>
                  </span>
                  <Icon name="arrow" size={16} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- Proceso ---------- */}
        <section className="v-section v-wrap" id="proceso">
          <div className="v-head">
            <div>
              <p className="v-eyebrow">Cómo funciona</p>
              <h2 className="v-h2">
                De crear tu página <em>a tu primer cobro</em>.
              </h2>
            </div>
          </div>
          <ol className="v-steps">
            <li>
              <span>01</span>
              <b>Armas tu página</b>
              <p>Unas fotos para presentarte, tus redes y tus precios. La ves en vivo mientras la armas.</p>
            </li>
            <li>
              <span>02</span>
              <b>Conectas tu Telegram</b>
              <p>Agregas nuestro bot a tu canal o grupo. Si no sabes cómo, lo hacemos contigo.</p>
            </li>
            <li>
              <span>03</span>
              <b>Compartes tu enlace</b>
              <p>Lo pones en tu Instagram, TikTok o X. Quien paga entra solo a tu Telegram.</p>
            </li>
            <li>
              <span>04</span>
              <b>Cobras cada mes</b>
              <p>Ves cada venta en tu panel. Quien deja de pagar, sale solo.</p>
            </li>
          </ol>
        </section>

        {/* ---------- Preguntas ---------- */}
        <section className="v-section v-wrap v-faq-wrap" id="preguntas">
          <div>
            <p className="v-eyebrow">Preguntas frecuentes</p>
            <h2 className="v-h2">
              Lo que más nos <em>preguntan</em>.
            </h2>
            <p className="v-text">
              ¿Tienes otra duda?{" "}
              <Link className="v-under-inline" href="/creadoras">
                Crea tu cuenta gratis
              </Link>{" "}
              y escríbenos desde tu panel.
            </p>
          </div>
          <div className="v-faq">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0}>
                <summary>
                  {f.q}
                  <Icon name="chevronDown" size={18} />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ---------- Cierre ---------- */}
        <section className="v-cta v-wrap" id="contacto">
          <div className="v-cta-in" style={{ backgroundImage: `url(${img("estudio", 1600, 800)})` }}>
            <div className="v-cta-copy">
              <h2 className="v-h2">
                ¿Tienes un Telegram privado? <em>Empieza a venderlo</em>.
              </h2>
              <p>Crea tu cuenta gratis, arma tu página y conecta tu canal. O pide solo el servicio que necesites.</p>
              <Link className="v-btn v-btn-light" href="/creadoras">
                Crear mi página <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="v-footer v-wrap">
        <a className="brand" href="#inicio">
          <BrandMark />
          <span>
            <span className="wordmark">enlazo <b>Studio</b></span>
          </span>
        </a>
        <nav>
          <Link href="/servicios">Servicios y precios</Link>
          <Link href="/creadoras">Vender mi Telegram</Link>
          <Link href="/explorar">Explorar</Link>
          <Link href="/login">Iniciar sesión</Link>
        </nav>
        <p className="v-credits">
          Fotos de <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash</a> y videos de{" "}
          <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Pexels</a> con licencia libre. Las personas que aparecen
          no son clientes de Enlazo.
        </p>
      </footer>
    </div>
  );
}
