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
  ["Así", "editamos", "tus", "videos"],
  ["con", "subtítulos", "que", "enganchan"],
  ["aunque", "lo", "vean", "sin", "sonido"],
];

const FAQ = [
  {
    q: "¿Tengo que firmar un contrato largo?",
    a: "No. Trabajamos mes a mes. Empiezas con el servicio que necesitas y puedes pausar o cancelar cuando quieras.",
  },
  {
    q: "¿Mi contenido sigue siendo mío?",
    a: "Sí. Tus videos, fotos y cuentas son tuyos. Nosotros solo los editamos, publicamos o administramos con tu permiso.",
  },
  {
    q: "¿Cómo me pagan mis suscriptores?",
    a: "Tus fans pagan con tarjeta o con cripto, viendo el precio en su moneda. Tú ves cada venta en tu panel y lo tuyo se deposita a tu cuenta.",
  },
  {
    q: "¿Puedo pedir solo la edición de videos?",
    a: "Sí. Cada servicio se contrata por separado: edición, manejo de redes o tu página de suscripciones.",
  },
  {
    q: "¿Quién ve mis documentos de identidad?",
    a: "Solo el equipo de VYRA, para verificar que eres mayor de edad y dueña de tu cuenta. Se guardan en un archivo privado y nunca se publican.",
  },
];

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="v-header">
      <div className="v-header-in">
        <a className="brand" href="#inicio" aria-label="VYRA STUDIO inicio">
          <BrandMark animated />
          <span>
            VYRA <b>STUDIO</b>
          </span>
        </a>
        <nav className={`v-nav${open ? " open" : ""}`} aria-label="Navegación principal" onClick={() => setOpen(false)}>
          <a href="#edicion">Edición</a>
          <a href="#redes">Redes</a>
          <a href="#pagina">Tu página</a>
          <a href="#trabajo">Demostraciones</a>
          <Link href="/servicios">Precios</Link>
          <Link className="v-nav-mobile" href="/login">
            Iniciar sesión
          </Link>
        </nav>
        <div className="v-header-actions">
          <Link className="v-link" href="/login">
            Iniciar sesión
          </Link>
          <Link className="v-btn v-btn-light v-btn-sm" href="/creadoras">
            Empezar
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
            <p className="v-eyebrow">Agencia para creadoras y creadores de contenido</p>
            <h1 className="v-h1">
              Tu contenido, <em>editado</em>, publicado y cobrado.
            </h1>
            <p className="v-lead">
              Editamos tus videos, manejamos tus redes y te armamos tu propia página de suscripciones.
              Un solo equipo, para que tú solo te preocupes por crear.
            </p>
            <div className="v-actions">
              <Link className="v-btn v-btn-accent" href="/creadoras">
                Quiero trabajar con VYRA <Icon name="arrow" />
              </Link>
              <a className="v-btn v-btn-ghost" href="#trabajo">
                Ver demostraciones
              </a>
            </div>
            <ul className="v-checks">
              <li>
                <Icon name="check" size={14} /> Sin contrato de permanencia
              </li>
              <li>
                <Icon name="check" size={14} /> Tus fans pagan en su moneda
              </li>
              <li>
                <Icon name="check" size={14} /> Tu contenido sigue siendo tuyo
              </li>
            </ul>
          </div>

          <div className="v-hero-media" aria-hidden="true">
            <figure className="v-hm-main">
              <LoopVideo src={clip("gimbal")} label="Creadora grabando con su teléfono" />
              <figcaption className="v-pill">
                <span className="v-rec" /> Grabación vertical 9:16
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
                  <b>Tu página en VYRA</b>
                  <small>/creador/tu-nombre</small>
                </div>
              </div>
              <div className="v-hm-plan">
                <span>Plan mensual</span>
                <b>$5 USD</b>
              </div>
              <small className="v-hm-local">Tu fan lo ve en su moneda: ≈ $90 MXN</small>
              <span className="v-hm-btn">Suscribirse</span>
            </div>
          </div>
        </section>

        <div className="v-band">
          <div className="v-wrap v-band-in">
            <span>Reels y TikTok</span>
            <i />
            <span>YouTube Shorts</span>
            <i />
            <span>Instagram</span>
            <i />
            <span>Página de suscripciones</span>
            <i />
            <span>Canal privado en Telegram</span>
          </div>
        </div>

        {/* ---------- 01 Edición ---------- */}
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
            <p className="v-num">01 · Edición de video y foto</p>
            <h2 className="v-h2">
              Videos que la gente <em>sí termina</em> de ver.
            </h2>
            <p className="v-text">
              Nos mandas tus clips como salen del celular. Te los regresamos listos para publicar, con el
              formato de cada red.
            </p>
            <ul className="v-list">
              <li>
                <b>Cortes y ritmo</b> pensados para que no se salgan en los primeros segundos.
              </li>
              <li>
                <b>Subtítulos animados</b> palabra por palabra, con tu tipografía y colores.
              </li>
              <li>
                <b>Color y audio</b> corregidos: piel natural, voz limpia, sin ruido de fondo.
              </li>
              <li>
                <b>Rostros difuminados</b> cuando no quieres mostrar tu cara o la de alguien más.
              </li>
            </ul>
            <Link className="v-under" href="/servicios#studio">
              Ver precios de edición <Icon name="arrow" />
            </Link>
          </div>
        </section>

        {/* ---------- 02 Redes ---------- */}
        <section className="v-feature v-feature-rev v-wrap" id="redes">
          <div className="v-feature-media v-social">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="v-social-photo" src={img("socialPlan", 1000, 760)} alt="Planeación de contenido en papel y celular" loading="lazy" />
            <div className="v-cal" aria-label="Ejemplo de calendario semanal de publicaciones">
              <div className="v-cal-head">
                <b>Calendario de la semana</b>
                <span className="v-tag">Ejemplo</span>
              </div>
              <div className="v-cal-grid">
                {[
                  ["Lun", "Reel", "Tutorial corto", "a"],
                  ["Mar", "Historia", "Encuesta", "b"],
                  ["Mié", "Carrusel", "5 tips", "c"],
                  ["Jue", "Reel", "Detrás de cámaras", "a"],
                  ["Vie", "En vivo", "Preguntas", "d"],
                  ["Sáb", "Historia", "Avance del plan", "b"],
                  ["Dom", "Descanso", "Respuestas", "e"],
                ].map(([d, t, s, k]) => (
                  <div className="v-cal-day" key={d}>
                    <small>{d}</small>
                    <span className={`v-cal-post k-${k}`}>
                      <b>{t}</b>
                      {s}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="v-report" aria-label="Ejemplo de reporte mensual">
              <div className="v-cal-head">
                <b>Reporte mensual</b>
                <span className="v-tag">Ejemplo</span>
              </div>
              <ul>
                <li>Qué publicaciones funcionaron mejor</li>
                <li>Seguidores nuevos y alcance</li>
                <li>Qué repetir y qué cambiar el próximo mes</li>
              </ul>
            </div>
          </div>
          <div className="v-feature-copy">
            <p className="v-num">02 · Manejo de redes y crecimiento</p>
            <h2 className="v-h2">
              Un plan claro cada semana, <em>no publicaciones al azar</em>.
            </h2>
            <p className="v-text">
              Revisamos tus redes, armamos un calendario contigo y publicamos a tiempo. Cada mes te
              enseñamos qué funcionó con datos de tus propias cuentas.
            </p>
            <ul className="v-list">
              <li>
                <b>Diagnóstico inicial</b> de tu perfil, tus horarios y tu contenido.
              </li>
              <li>
                <b>Calendario y publicación</b> de reels, carruseles e historias.
              </li>
              <li>
                <b>Respuesta a tu comunidad</b> en comentarios y mensajes, con tu tono.
              </li>
              <li>
                <b>Reporte mensual</b> sencillo, sin tecnicismos.
              </li>
            </ul>
            <Link className="v-under" href="/servicios#management">
              Pedir una propuesta <Icon name="arrow" />
            </Link>
          </div>
        </section>

        {/* ---------- 03 Página ---------- */}
        <section className="v-feature v-wrap" id="pagina">
          <div className="v-feature-media v-page-demo">
            <div className="v-browser">
              <div className="v-browser-bar">
                <i />
                <i />
                <i />
                <span>vyra · /ejemplo/fitness</span>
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
            <p className="v-num">03 · Tu página de suscripciones</p>
            <h2 className="v-h2">
              Tu página, tus precios, <em>tu comunidad</em>.
            </h2>
            <p className="v-text">
              Una página con tu foto, tus muestras y tus planes. Tus fans se suscriben en un minuto y
              reciben su acceso privado al instante.
            </p>
            <ul className="v-list">
              <li>
                <b>Tú pones el precio</b> en dólares; cada fan lo ve aproximado en su moneda.
              </li>
              <li>
                <b>Tarjeta o cripto</b>, con renovación mensual y cancelación en un clic.
              </li>
              <li>
                <b>Acceso automático</b> a tu canal privado; sale solo cuando deja de pagar.
              </li>
              <li>
                <b>Panel de ganancias</b> con cada venta, tu parte y tu saldo.
              </li>
            </ul>
            <Link className="v-under" href="/ejemplo/fitness">
              Ver una página de ejemplo <Icon name="arrow" />
            </Link>
          </div>
        </section>

        <Showcase />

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
              <p className="v-eyebrow">Cómo trabajamos</p>
              <h2 className="v-h2">
                De la primera llamada <em>a tu primer cobro</em>.
              </h2>
            </div>
          </div>
          <ol className="v-steps">
            <li>
              <span>01</span>
              <b>Diagnóstico</b>
              <p>Revisamos tus redes, tu contenido y lo que ya vendes. Te decimos qué mejorar primero.</p>
            </li>
            <li>
              <span>02</span>
              <b>Tu página y tus planes</b>
              <p>Armamos tu página con tu imagen. Tú decides cuánto cuesta cada plan.</p>
            </li>
            <li>
              <span>03</span>
              <b>Contenido y crecimiento</b>
              <p>Editamos tus videos, publicamos por ti y medimos qué funciona cada mes.</p>
            </li>
            <li>
              <span>04</span>
              <b>Cobras cada mes</b>
              <p>Tus fans pagan en su moneda y tú ves cada venta en tu panel.</p>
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
                ¿Creas contenido? <em>Hablemos</em> de tu siguiente paso.
              </h2>
              <p>Crea tu cuenta gratis, arma tu página y pide la edición o el manejo de redes que necesites.</p>
              <Link className="v-btn v-btn-light" href="/creadoras">
                Empezar con VYRA <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="v-footer v-wrap">
        <a className="brand" href="#inicio">
          <BrandMark />
          <span>
            VYRA <b>STUDIO</b>
          </span>
        </a>
        <nav>
          <Link href="/servicios">Servicios y precios</Link>
          <Link href="/creadoras">Para creadoras</Link>
          <Link href="/explorar">Explorar</Link>
          <Link href="/login">Iniciar sesión</Link>
        </nav>
        <p className="v-credits">
          Fotos de <a href="https://unsplash.com/license" target="_blank" rel="noreferrer">Unsplash</a> y videos de{" "}
          <a href="https://www.pexels.com/license/" target="_blank" rel="noreferrer">Pexels</a> con licencia libre. Las personas que aparecen
          no son clientes de VYRA.
        </p>
      </footer>
    </div>
  );
}
