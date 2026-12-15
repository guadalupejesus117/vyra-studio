"use client";

import Link from "next/link";
import { useEffect } from "react";
import Showcase from "@/components/Showcase";
import LazyScene from "@/components/LazyScene";
import Icon from "@/components/Icon";
import BrandMark from "@/components/BrandMark";
import { EXAMPLES } from "@/lib/examples";

export default function Home() {
  useEffect(() => {
    // --- Menú móvil ---
    const toggle = document.querySelector<HTMLElement>(".menu-toggle");
    const nav = document.querySelector<HTMLElement>(".main-nav");
    const onToggle = () => {
      if (!nav || !toggle) return;
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    };
    toggle?.addEventListener("click", onToggle);
    const links = nav ? Array.from(nav.querySelectorAll("a")) : [];
    const onLink = () => {
      nav?.classList.remove("open");
      toggle?.setAttribute("aria-expanded", "false");
    };
    links.forEach((l) => l.addEventListener("click", onLink));

    // --- Teléfono 3D: arrastrar para girar ---
    const stage = document.querySelector<HTMLElement>(".phone3d-stage");
    const phone = document.getElementById("phone3d");
    let dragging = false;
    let sx = 0;
    let sy = 0;
    let ry = -18;
    let rx = 6;
    let idle: ReturnType<typeof setTimeout>;
    const apply = () => {
      if (phone) phone.style.transform = `rotateY(${ry}deg) rotateX(${rx}deg)`;
    };
    const start = (e: MouseEvent | TouchEvent) => {
      dragging = true;
      phone?.classList.remove("spin");
      stage?.classList.add("dragging");
      clearTimeout(idle);
      const p = "touches" in e ? e.touches[0] : e;
      sx = p.clientX;
      sy = p.clientY;
      apply();
    };
    const move = (e: MouseEvent | TouchEvent) => {
      if (!dragging) return;
      const p = "touches" in e ? e.touches[0] : e;
      if ("touches" in e) e.preventDefault();
      ry += (p.clientX - sx) * 0.6;
      rx -= (p.clientY - sy) * 0.4;
      rx = Math.max(-30, Math.min(30, rx));
      sx = p.clientX;
      sy = p.clientY;
      apply();
    };
    const end = () => {
      if (!dragging) return;
      dragging = false;
      stage?.classList.remove("dragging");
      idle = setTimeout(() => {
        if (phone) {
          phone.style.transform = "";
          phone.classList.add("spin");
        }
      }, 3500);
    };
    stage?.addEventListener("mousedown", start);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", end);
    stage?.addEventListener("touchstart", start, { passive: false });
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", end);

    return () => {
      toggle?.removeEventListener("click", onToggle);
      links.forEach((l) => l.removeEventListener("click", onLink));
      stage?.removeEventListener("mousedown", start);
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", end);
      stage?.removeEventListener("touchstart", start);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", end);
      clearTimeout(idle);
    };
  }, []);

  return (
    <>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />

      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="VYRA STUDIO inicio">
          <BrandMark animated />
          <span>
            VYRA <b>STUDIO</b>
          </span>
        </a>
        <button className="menu-toggle" aria-label="Abrir menú" aria-expanded="false">
          <span />
          <span />
        </button>
        <nav className="main-nav" aria-label="Navegación principal">
          <a href="#servicios">Servicios</a>
                              <a href="#trabajo">Trabajo</a>
          <a href="#proceso">Cómo trabajamos</a>
          <Link href="/creadoras">Para creadoras</Link>
          <span className="nav-mobile-only">
            <Link href="/login">Iniciar sesión</Link>
          </span>
        </nav>
        <div className="header-actions">
          <Link className="login-link" href="/login">
            Iniciar sesión
          </Link>
          <a className="button button-small button-light" href="#contacto">
            Hablemos <Icon name="arrow" />
          </a>
        </div>
      </header>

      <main>
        <section className="hero section-wrap" id="inicio">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="eyebrow-dot" /> AGENCIA PARA CREADORAS DE CONTENIDO
            </div>
            <h1>
              Tú creas.
              <br />
              <span className="gradient-text">Nosotros te hacemos crecer.</span>
            </h1>
            <p className="hero-lead">
              Edición de video, manejo de redes, estrategia de crecimiento y tu propia
              página de suscripciones con cobro en cualquier país. Todo en un solo equipo.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/creadoras">
                Quiero trabajar con VYRA <Icon name="arrow" />
              </Link>
              <a className="text-link" href="#trabajo">
                Ver nuestro trabajo <Icon name="down" />
              </a>
            </div>
            <div className="hero-stats">
              <div><b>3 en 1</b><small>EDICIÓN · REDES · VENTAS</small></div>
              <div><b>+135</b><small>MONEDAS ACEPTADAS</small></div>
              <div><b>1 panel</b><small>TODO EN UN LUGAR</small></div>
            </div>
          </div>

          <div
            className="hero-art"
            aria-label="Demostración interactiva de la app VYRA en un teléfono 3D"
          >
            <div className="phone-aura" />
            <LazyScene />
            <div className="orbit orbit-a" />
            <div className="orbit orbit-c" />
            <div className="phone3d-float">
              <div className="phone3d-stage" title="Arrástralo para girarlo">
                <div className="phone3d spin" id="phone3d">
                  <div className="pface pf-right">
                    <span className="side-btn sb-top" />
                    <span className="side-btn sb-bot" />
                  </div>
                  <div className="pface pf-left">
                    <span className="side-btn sb-pwr" />
                  </div>
                  <div className="pface pf-top" />
                  <div className="pface pf-bottom" />
                  <div className="pface pf-back">
                    <div className="cam-module">
                      <i />
                      <i />
                      <i />
                    </div>
                    <div className="back-logo">
                      <BrandMark size={30} />VYRA
                    </div>
                    <div className="back-tag">STUDIO</div>
                  </div>
                  <div className="pface pf-front">
                    <div className="screen">
                      <div className="notch" />
                      <div className="ui-track">
                        <div className="ui-slide">
                          <div className="ui-topbar">
                            <span className="ui-logo">VYRA</span>
                            <span className="ui-bell"><Icon name="dot" size={14} /></span>
                          </div>
                          <div className="ui-h">
                            Descubre
                            <br />
                            creadores
                          </div>
                          <div className="ui-card">
                            <div className="ui-row">
                              <div className="ui-av">L</div>
                              <div className="ui-meta">
                                <b>Luna Vega</b>
                                <small>Creador · Premium</small>
                              </div>
                              <span className="ui-verif"><Icon name="check" size={10} /></span>
                            </div>
                            <div className="ui-plan">
                              <span>Suscripción · 1 mes</span>
                              <b>$5</b>
                            </div>
                            <div className="ui-btn">Suscribirse</div>
                          </div>
                          <div className="ui-note">Vista de ejemplo de la app</div>
                        </div>
                        <div className="ui-slide">
                          <div className="ui-topbar">
                            <span className="ui-logo">Pago seguro</span>
                            <span className="ui-bell"><Icon name="lock" size={13} /></span>
                          </div>
                          <div className="ui-price">
                            $5.00<small>USD / mes</small>
                          </div>
                          <div className="ui-local">≈ MXN $90.00 · en tu moneda</div>
                          <div className="ui-field">•••• •••• •••• 4242</div>
                          <div className="ui-btn">Pagar ahora</div>
                          <div className="ui-note">
                            Cobro mensual · cancela cuando quieras
                          </div>
                        </div>
                        <div className="ui-slide ui-center">
                          <div className="ui-check"><Icon name="check" size={30} /></div>
                          <div className="ui-h2">¡Acceso activado!</div>
                          <div className="ui-sub">
                            Tu suscripción vence en 30 días
                          </div>
                        </div>
                        <div className="ui-slide">
                          <div className="ui-tg-head">
                            <span className="ui-tg-ic"><Icon name="send" size={14} /></span>
                            <div>
                              <b>Canal privado</b>
                              <small>VYRA · Luna Vega</small>
                            </div>
                          </div>
                          <div className="ui-bubble">
                            Bienvenida. Tu acceso está activo por 30 días.
                          </div>
                          <div className="ui-btn ui-tg-btn">Unirse al canal</div>
                          <div className="ui-note">
                            Acceso entregado automáticamente
                          </div>
                        </div>
                        <div className="ui-slide">
                          <div className="ui-topbar">
                            <span className="ui-logo">VYRA</span>
                            <span className="ui-bell"><Icon name="dot" size={14} /></span>
                          </div>
                          <div className="ui-h">
                            Descubre
                            <br />
                            creadores
                          </div>
                          <div className="ui-card">
                            <div className="ui-row">
                              <div className="ui-av">L</div>
                              <div className="ui-meta">
                                <b>Luna Vega</b>
                                <small>Creador · Premium</small>
                              </div>
                              <span className="ui-verif"><Icon name="check" size={10} /></span>
                            </div>
                            <div className="ui-plan">
                              <span>Suscripción · 1 mes</span>
                              <b>$5</b>
                            </div>
                            <div className="ui-btn">Suscribirse</div>
                          </div>
                          <div className="ui-note">Vista de ejemplo de la app</div>
                        </div>
                      </div>
                      <div className="screen-glare" />
                    </div>
                  </div>
                </div>
                <div className="phone-shadow" />
              </div>
            </div>
            <div className="demo-dots" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
            </div>
            <div className="art-caption">
              ASÍ COMPRA UN FAN
              <br />
              <b>ELIGE · PAGA · ENTRA AL CANAL</b>
            </div>
          </div>

          <div className="hero-bottom">
            <span>VYRA STUDIO</span>
            <span className="scroll-line" />
            <span>EDICIÓN · REDES · SUSCRIPCIONES</span>
            <span className="hero-bottom-right">
              MÉXICO · LATAM · ESPAÑA
            </span>
          </div>
        </section>

        <section className="intro section-wrap" id="about">
          <div className="section-kicker">NOSOTROS</div>
          <div className="intro-grid">
            <h2>
              No solo hacemos
              <br />
              que suceda.
              <br />
              <span className="muted">Lo hacemos crecer.</span>
            </h2>
            <div className="intro-text">
              <p>
                VYRA conecta tecnología, creatividad y gestión en un mismo
                ecosistema. Desde una presencia digital propia hasta producción de
                contenido y acompañamiento operativo.
              </p>
              <a className="under-link" href="#contacto">
                Conversemos sobre tu proyecto <Icon name="arrow" />
              </a>
            </div>
          </div>
        </section>

        <section className="divisions section-wrap" id="platform">
          <div className="section-heading">
            <div>
              <div className="section-kicker">LO QUE HACEMOS</div>
              <h2>
                Tres áreas.
                <br />
                <span className="muted">Un solo equipo para ti.</span>
              </h2>
            </div>
            <p>
              Soluciones que trabajan juntas o por separado, según el momento de tu
              negocio.
            </p>
          </div>
          <div className="division-grid">
            <article className="division-card platform-card">
              <div className="division-top">
                <span>01 / PLATAFORMA</span>
                <span className="division-symbol"><Icon name="grid" size={20} /></span>
              </div>
              <div className="abstract-window">
                <div className="window-bar">
                  <i />
                  <i />
                  <i />
                  <span>vyra.studio/tu-nombre</span>
                </div>
                <div className="window-content">
                  <div className="window-avatar">V</div>
                  <div className="window-lines">
                    <i />
                    <i />
                  </div>
                  <div className="window-pills">
                    <i />
                    <i />
                    <i />
                  </div>
                  <div className="window-link" />
                  <div className="window-link short" />
                </div>
              </div>
              <h3>
                Tu página.
                <br />
                Tus precios.
              </h3>
              <p>
                Página de suscripciones con tu imagen, cobro en la moneda de cada fan,
                acceso automático a tu canal privado y panel de ganancias.
              </p>
              <a href="/creadoras" className="card-link">
                Ver cómo funciona <Icon name="arrow" />
              </a>
            </article>

            <article className="division-card studio-card" id="studio">
              <div className="division-top">
                <span>02 / ESTUDIO</span>
                <span className="division-symbol"><Icon name="film" size={20} /></span>
              </div>
              <div className="studio-art">
                <div className="studio-frame">
                  <span>EDICIÓN</span>
                  <b>
                    REELS
                    <br />
                    QUE RETIENEN.
                  </b>
                  <small>VYRA STUDIO · POSTPRODUCCIÓN</small>
                </div>
                
              </div>
              <h3>
                Edición
                <br />
                que retiene.
              </h3>
              <p>
                Reels y TikToks con ritmo, color y subtítulos. Fotografía, retoque y
                difuminado de rostros cuando lo necesitas.
              </p>
              <a href="#trabajo" className="card-link">
                Ver trabajos <Icon name="arrow" />
              </a>
            </article>

            <article className="division-card management-card" id="management">
              <div className="division-top">
                <span>03 / GESTIÓN</span>
                <span className="division-symbol"><Icon name="layers" size={20} /></span>
              </div>
              <div className="management-art">
                <div className="manage-ring ring-one" />
                <div className="manage-ring ring-two" />
                <div className="manage-center">
                  VYRA
                  <br />
                  <small>GESTIÓN</small>
                </div>
                <span className="manage-tag tag-a">ESTRATEGIA</span>
                <span className="manage-tag tag-b">OPERACIÓN</span>
                <span className="manage-tag tag-c">SOPORTE</span>
              </div>
              <h3>
                Redes
                <br />
                que crecen.
              </h3>
              <p>
                Calendario de publicaciones, estrategia, respuesta a tu comunidad y
                un reporte mensual con lo que funciona.
              </p>
              <a href="/servicios" className="card-link">
                Pedir una propuesta <Icon name="arrow" />
              </a>
            </article>
          </div>
        </section>

        <Showcase />

        <section className="examples section-wrap" id="ejemplos">
          <div className="section-heading">
            <div>
              <div className="section-kicker">PÁGINAS DE EJEMPLO</div>
              <h2>
                Así se vería
                <br />
                <span className="muted">tu página en VYRA.</span>
              </h2>
            </div>
            <p>
              Tres muestras con estilos distintos. No son creadoras reales: son plantillas para que
              veas portada, galería y planes antes de abrir la tuya.
            </p>
          </div>
          <div className="ex-grid">
            {EXAMPLES.map((e) => (
              <Link key={e.slug} href={`/ejemplo/${e.slug}`} className="ex-card">
                <span className="ex-cover" style={{ backgroundImage: `url(${e.profile.theme?.cover_url})` }} />
                <span className="ex-tag">Ejemplo</span>
                <span className="ex-avatar" style={{ background: e.profile.theme?.accent }}>{e.profile.avatarChar}</span>
                <b>{e.label}</b>
                <small>
                  {e.plans.length} {e.plans.length === 1 ? "plan" : "planes"} · desde ${Math.min(...e.plans.map((p) => p.priceUsd))} USD
                </small>
                <span className="ex-link">
                  Ver ejemplo <Icon name="arrow" size={14} />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section className="process section-wrap" id="proceso">
          <div className="section-heading">
            <div>
              <div className="section-kicker">CÓMO TRABAJAMOS</div>
              <h2>
                De la primera llamada
                <br />
                <span className="muted">a tu primer cobro.</span>
              </h2>
            </div>
            <p>Sin contratos largos. Empiezas con lo que necesitas y sumas servicios cuando quieras.</p>
          </div>
          <ol className="process-list">
            <li>
              <span className="process-n">01</span>
              <b>Diagnóstico</b>
              <small>Revisamos tus redes, tu contenido y lo que ya vendes. Te decimos qué mejorar primero.</small>
            </li>
            <li>
              <span className="process-n">02</span>
              <b>Tu página y tus planes</b>
              <small>Armamos tu página de suscripciones con tu imagen. Tú decides cuánto cobra cada plan.</small>
            </li>
            <li>
              <span className="process-n">03</span>
              <b>Contenido y crecimiento</b>
              <small>Editamos tus videos, programamos publicaciones y medimos qué funciona cada mes.</small>
            </li>
            <li>
              <span className="process-n">04</span>
              <b>Cobras cada mes</b>
              <small>Tus fans pagan en su moneda y lo tuyo te llega directo. Ves cada venta en tu panel.</small>
            </li>
          </ol>
        </section>

        <section className="services section-wrap" id="servicios">
          <div className="section-heading">
            <div>
              <div className="section-kicker">SERVICIOS</div>
              <h2>
                De la idea
                <br />
                <span className="muted">al siguiente nivel.</span>
              </h2>
            </div>
            <p>
              Servicios flexibles para proyectos que necesitan creatividad,
              estructura o ambas.
            </p>
          </div>
          <div className="service-list">
            <div>
              <span>01</span>
              <b>Edición de video y fotografía</b>
              <small>Reels, TikToks y fotos con color, ritmo y subtítulos. Difuminado de rostros si lo necesitas.</small>
              <span className="service-arrow"><Icon name="arrow" size={18} /></span>
            </div>
            <div>
              <span>02</span>
              <b>Diseño y presencia digital</b>
              <small>Páginas, identidad visual y experiencias digitales.</small>
              <span className="service-arrow"><Icon name="arrow" size={18} /></span>
            </div>
            <div>
              <span>03</span>
              <b>Manejo de redes y crecimiento</b>
              <small>Calendario, publicaciones, estrategia y reportes para que crezcas cada mes.</small>
              <span className="service-arrow"><Icon name="arrow" size={18} /></span>
            </div>
            <div>
              <span>04</span>
              <b>Asistencia y soluciones a medida</b>
              <small>Un plan de trabajo según tus objetivos.</small>
              <span className="service-arrow"><Icon name="arrow" size={18} /></span>
            </div>
          </div>
        </section>

        <section className="contact section-wrap" id="contacto">
          <div className="contact-panel">
            <div className="contact-orb" />
            <div className="section-kicker">CONTACTO</div>
            <h2>
              ¿Creas contenido?
              <br />
              <span className="gradient-text">Hablemos de tu siguiente paso.</span>
            </h2>
            <p>
              Crea tu cuenta gratis, arma tu página y pide la edición o el manejo de redes que necesites.
            </p>
            <Link className="button button-primary" href="/creadoras">
              Empezar con VYRA <Icon name="arrow" />
            </Link>
            <span className="contact-note">
              SIN COSTO DE ALTA · CANCELAS CUANDO QUIERAS
            </span>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand" href="#inicio">
          <BrandMark />
          <span>
            VYRA <b>STUDIO</b>
          </span>
        </a>
        <a href="#inicio">VOLVER ARRIBA <Icon name="up" size={12} /></a>
      </footer>
    </>
  );
}
