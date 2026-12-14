"use client";

import Link from "next/link";
import { useEffect } from "react";
import Showcase from "@/components/Showcase";
import LazyScene from "@/components/LazyScene";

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
          <span className="brand-mark">V</span>
          <span>
            VYRA <b>STUDIO</b>
          </span>
        </a>
        <button className="menu-toggle" aria-label="Abrir menú" aria-expanded="false">
          <span />
          <span />
        </button>
        <nav className="main-nav" aria-label="Navegación principal">
          <a href="#platform">Platform</a>
          <a href="#studio">Studio</a>
          <a href="#management">Management</a>
          <a href="#trabajo">Trabajo</a>
          <Link href="/servicios">Servicios</Link>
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
            Hablemos <span>↗</span>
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
                Quiero trabajar con VYRA <span>↗</span>
              </Link>
              <a className="text-link" href="#trabajo">
                Ver nuestro trabajo <span>↓</span>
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
                      <span className="brand-mark">V</span>VYRA
                    </div>
                    <div className="back-tag">STUDIO</div>
                  </div>
                  <div className="pface pf-front">
                    <div className="screen">
                      <div className="notch" />
                      <div className="ui-track">
                        <div className="ui-slide">
                          <div className="ui-topbar">
                            <span className="ui-logo">✦ VYRA</span>
                            <span className="ui-bell">◐</span>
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
                              <span className="ui-verif">✓</span>
                            </div>
                            <div className="ui-plan">
                              <span>Suscripción · 1 mes</span>
                              <b>$5</b>
                            </div>
                            <div className="ui-btn">Suscribirse</div>
                          </div>
                          <div className="ui-note">+1,200 creadores en el mundo</div>
                        </div>
                        <div className="ui-slide">
                          <div className="ui-topbar">
                            <span className="ui-logo">Pago seguro</span>
                            <span className="ui-bell">🔒</span>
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
                          <div className="ui-check">✓</div>
                          <div className="ui-h2">¡Acceso activado!</div>
                          <div className="ui-sub">
                            Tu suscripción vence en 30 días
                          </div>
                        </div>
                        <div className="ui-slide">
                          <div className="ui-tg-head">
                            <span className="ui-tg-ic">✈</span>
                            <div>
                              <b>Canal privado</b>
                              <small>VYRA · Luna Vega</small>
                            </div>
                          </div>
                          <div className="ui-bubble">
                            ¡Bienvenid@! 🎉 Tu acceso está activo por 30 días.
                          </div>
                          <div className="ui-btn ui-tg-btn">Unirse al canal</div>
                          <div className="ui-note">
                            Acceso entregado automáticamente
                          </div>
                        </div>
                        <div className="ui-slide">
                          <div className="ui-topbar">
                            <span className="ui-logo">✦ VYRA</span>
                            <span className="ui-bell">◐</span>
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
                              <span className="ui-verif">✓</span>
                            </div>
                            <div className="ui-plan">
                              <span>Suscripción · 1 mes</span>
                              <b>$5</b>
                            </div>
                            <div className="ui-btn">Suscribirse</div>
                          </div>
                          <div className="ui-note">+1,200 creadores en el mundo</div>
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
              LIVE PRODUCT DEMO
              <br />
              <b>SUSCRÍBETE · PAGA · TELEGRAM</b>
            </div>
          </div>

          <div className="hero-bottom">
            <span>01 / 03</span>
            <span className="scroll-line" />
            <span>SCROLL TO EXPLORE</span>
            <span className="hero-bottom-right">
              INDEPENDENT MINDS. LIMITLESS POSSIBILITIES.
            </span>
          </div>
        </section>

        <section className="intro section-wrap" id="about">
          <div className="section-kicker">01 — THE VYRA APPROACH</div>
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
                Conversemos sobre tu proyecto <span>↗</span>
              </a>
            </div>
          </div>
        </section>

        <section className="divisions section-wrap" id="platform">
          <div className="section-heading">
            <div>
              <div className="section-kicker">02 — WHAT WE DO</div>
              <h2>
                Tres divisiones.
                <br />
                <span className="muted">Una misma visión.</span>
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
                <span>01 / PLATFORM</span>
                <span className="division-symbol">✳</span>
              </div>
              <div className="abstract-window">
                <div className="window-bar">
                  <i />
                  <i />
                  <i />
                  <span>vyra.space</span>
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
                Tu espacio.
                <br />
                Tus reglas.
              </h3>
              <p>
                Herramientas para organizar tu presencia digital, enlaces, páginas,
                comunidades y membresías desde un solo lugar.
              </p>
              <a href="#contacto" className="card-link">
                Explorar Platform <span>↗</span>
              </a>
            </article>

            <article className="division-card studio-card" id="studio">
              <div className="division-top">
                <span>02 / STUDIO</span>
                <span className="division-symbol">◈</span>
              </div>
              <div className="studio-art">
                <div className="studio-frame">
                  <span>CREATE</span>
                  <b>
                    WITHOUT
                    <br />
                    LIMITS.
                  </b>
                  <small>VYRA / VISUAL DEPARTMENT</small>
                </div>
                <div className="studio-spark">✳</div>
              </div>
              <h3>
                Ideas que
                <br />
                se sienten.
              </h3>
              <p>
                Producción y edición audiovisual, fotografía, diseño y piezas
                digitales que cuentan tu historia.
              </p>
              <a href="#contacto" className="card-link">
                Explorar Studio <span>↗</span>
              </a>
            </article>

            <article className="division-card management-card" id="management">
              <div className="division-top">
                <span>03 / MANAGEMENT</span>
                <span className="division-symbol">⌘</span>
              </div>
              <div className="management-art">
                <div className="manage-ring ring-one" />
                <div className="manage-ring ring-two" />
                <div className="manage-center">
                  VYRA
                  <br />
                  <small>OPS</small>
                </div>
                <span className="manage-tag tag-a">ESTRATEGIA</span>
                <span className="manage-tag tag-b">OPERACIÓN</span>
                <span className="manage-tag tag-c">SOPORTE</span>
              </div>
              <h3>
                Tu negocio,
                <br />
                en movimiento.
              </h3>
              <p>
                Administración de plataformas, comunidades y operaciones digitales
                con acompañamiento personalizado.
              </p>
              <a href="#contacto" className="card-link">
                Explorar Management <span>↗</span>
              </a>
            </article>
          </div>
        </section>

        <Showcase />

        <section className="statement section-wrap">
          <div className="statement-glow" />
          <div className="section-kicker">03 — BUILT AROUND YOU</div>
          <h2>
            Tu marca no debería
            <br />
            adaptarse a la herramienta.
            <br />
            <span className="gradient-text">La herramienta se adapta a ti.</span>
          </h2>
          <p>
            Empieza con lo que necesitas hoy. Activa nuevas posibilidades cuando
            estés listo.
          </p>
          <a className="button button-light" href="#contacto">
            Encuentra tu punto de partida <span>↗</span>
          </a>
        </section>

        <section className="services section-wrap">
          <div className="section-heading">
            <div>
              <div className="section-kicker">04 — HOW WE CAN HELP</div>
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
              <span className="service-arrow">↗</span>
            </div>
            <div>
              <span>02</span>
              <b>Diseño y presencia digital</b>
              <small>Páginas, identidad visual y experiencias digitales.</small>
              <span className="service-arrow">↗</span>
            </div>
            <div>
              <span>03</span>
              <b>Manejo de redes y crecimiento</b>
              <small>Calendario, publicaciones, estrategia y reportes para que crezcas cada mes.</small>
              <span className="service-arrow">↗</span>
            </div>
            <div>
              <span>04</span>
              <b>Asistencia y soluciones a medida</b>
              <small>Un plan de trabajo según tus objetivos.</small>
              <span className="service-arrow">↗</span>
            </div>
          </div>
        </section>

        <section className="contact section-wrap" id="contacto">
          <div className="contact-panel">
            <div className="contact-orb" />
            <div className="section-kicker">05 — LET&apos;S BUILD SOMETHING</div>
            <h2>
              Lo que imaginas
              <br />
              <span className="gradient-text">puede empezar aquí.</span>
            </h2>
            <p>
              Cuéntanos qué tienes en mente. Estamos construyendo algo diferente.
            </p>
            <Link className="button button-primary" href="/explorar">
              Explorar servicios <span>↗</span>
            </Link>
            <span className="contact-note">
              RESPUESTA PERSONALIZADA · SIN COMPROMISO
            </span>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="brand" href="#inicio">
          <span className="brand-mark">V</span>
          <span>
            VYRA <b>STUDIO</b>
          </span>
        </a>
        <span>© 2026 VYRA STUDIO. ALL RIGHTS RESERVED.</span>
        <a href="#inicio">VOLVER ARRIBA ↑</a>
      </footer>
    </>
  );
}
