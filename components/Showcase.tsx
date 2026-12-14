"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";

// "Nuestro trabajo": muestras interactivas de lo que hace el estudio de VYRA.
// Las 4 demos usan arte original de ejemplo (public/portfolio). Los trabajos reales
// los sube el dueño desde /admin (Portafolio) y aparecen abajo automáticamente.

type Item = {
  id: string;
  title: string;
  kind: "video" | "antes_despues" | "imagen";
  media_url: string;
  before_url: string | null;
};

function Tilt({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  function onMove(e: React.PointerEvent) {
    if (e.pointerType !== "mouse") return; // en celular no inclinamos (evita trabas al hacer scroll)
    const el = ref.current!;
    const b = el.getBoundingClientRect();
    const x = (e.clientX - b.left) / b.width - 0.5;
    const y = (e.clientY - b.top) / b.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateZ(0)`;
  }
  return (
    <div ref={ref} className={`sc-card ${className}`} onPointerMove={onMove} onPointerLeave={() => ref.current && (ref.current.style.transform = "")}>
      {children}
    </div>
  );
}

function BeforeAfter({ before, after, beforeFilter, label }: { before: string; after: string; beforeFilter?: string; label?: string }) {
  const [pos, setPos] = useState(50);
  return (
    <div className="ba" style={{ ["--pos" as string]: `${pos}%` }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={after} alt={label ? `${label} (después)` : "Después"} loading="lazy" draggable={false} />
      <div className="ba-before">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={before} alt={label ? `${label} (antes)` : "Antes"} loading="lazy" draggable={false} style={beforeFilter ? { filter: beforeFilter } : undefined} />
      </div>
      <div className="ba-line" aria-hidden="true"><span><Icon name="compare" size={18} /></span></div>
      <span className="ba-tag ba-l">ANTES</span>
      <span className="ba-tag ba-r">DESPUÉS</span>
      <input
        type="range"
        min={0}
        max={100}
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label="Desliza para comparar antes y después"
      />
    </div>
  );
}

function FaceBlur() {
  const [on, setOn] = useState(true);
  return (
    <div className="fb">
      <div className="fb-move">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/portfolio/retrato.svg" alt="Ejemplo de video con rostro difuminado" loading="lazy" />
        <div className={`fb-box${on ? " on" : ""}`} aria-hidden="true">
          <div className="fb-blur" />
          <span className="fb-label">ROSTRO · SEGUIMIENTO</span>
        </div>
      </div>
      <button type="button" className="fb-toggle" onClick={() => setOn(!on)} aria-pressed={on}>
        <Icon name={on ? "eyeOff" : "eye"} size={14} /> {on ? "Difuminado activado" : "Ver sin difuminar"}
      </button>
    </div>
  );
}

const WORDS = ["Así", "edito", "mis", "videos", "con", "subtítulos", "que", "enganchan"];

function Captions() {
  return (
    <div className="reel">
      <div className="reel-bg" />
      <div className="reel-top">
        <span className="rec-dot">REC</span>
        <span>9:16</span>
      </div>
      <div className="reel-caps" aria-label="Ejemplo de subtítulos animados">
        {WORDS.map((w, i) => (
          <span key={i} style={{ animationDelay: `${i * 0.45}s` }}>
            {w}
          </span>
        ))}
      </div>
      <div className="reel-side" aria-hidden="true">
        <i><Icon name="heart" size={14} /></i>
        <i><Icon name="chat" size={14} /></i>
        <i><Icon name="share" size={14} /></i>
      </div>
      <div className="reel-bar" aria-hidden="true"><b /></div>
    </div>
  );
}

function Timeline() {
  return (
    <div className="tl" aria-label="Ejemplo de línea de tiempo de edición">
      <div className="tl-view">
        <div className="tl-frame f1" />
        <div className="tl-frame f2" />
        <div className="tl-frame f3" />
        <span className="tl-time">00:12 / 00:30</span>
      </div>
      <div className="tl-tracks">
        <div className="tl-track v">
          <i style={{ width: "28%" }} />
          <i style={{ width: "18%" }} />
          <i style={{ width: "34%" }} />
          <i style={{ width: "14%" }} />
        </div>
        <div className="tl-track t">
          <i style={{ width: "40%", marginLeft: "8%" }} />
          <i style={{ width: "30%" }} />
        </div>
        <div className="tl-track a">
          <svg viewBox="0 0 200 20" preserveAspectRatio="none">
            <path d="M0 10 Q5 2 10 10 T20 10 T30 10 T40 10 T50 10 T60 10 T70 10 T80 10 T90 10 T100 10 T110 10 T120 10 T130 10 T140 10 T150 10 T160 10 T170 10 T180 10 T190 10 T200 10" />
          </svg>
        </div>
        <span className="tl-head" />
      </div>
    </div>
  );
}

export default function Showcase({ inner = false }: { inner?: boolean }) {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    // El cliente de base de datos se descarga aparte para no hacer pesada la portada.
    import("@/lib/supabaseClient").then(({ supabase }) => {
      if (!supabase) return;
      supabase
      .from("portfolio_items")
      .select("id, title, kind, media_url, before_url")
      .eq("is_public", true)
      .order("sort")
      .limit(12)
      .then(({ data }) => setItems((data as Item[]) ?? []));
    });
  }, []);

  return (
    <section className={`showcase${inner ? "" : " section-wrap"}`} id="trabajo">
      <div className="section-heading">
        <div>
          <div className="section-kicker">NUESTRO TRABAJO</div>
          <h2>
            Lo que hacemos
            <br />
            <span className="muted">con tu contenido.</span>
          </h2>
        </div>
        <p>Tócalo y juega: así se ven los videos y fotos que entrega el estudio de VYRA.</p>
      </div>

      <div className="sc-grid">
        <Tilt className="sc-wide">
          <BeforeAfter
            before="/portfolio/escena.svg"
            after="/portfolio/escena.svg"
            beforeFilter="saturate(.25) brightness(.78) contrast(.85)"
            label="Corrección de color"
          />
          <div className="sc-cap">
            <b>Color y luz profesional</b>
            <small>Desliza: del video plano del celular a un acabado de cine.</small>
          </div>
        </Tilt>
        <Tilt>
          <FaceBlur />
          <div className="sc-cap">
            <b>Rostro difuminado</b>
            <small>Ocultamos caras (tuyas o de otros) con seguimiento cuadro por cuadro.</small>
          </div>
        </Tilt>
        <Tilt>
          <Captions />
          <div className="sc-cap">
            <b>Subtítulos que enganchan</b>
            <small>Reels y TikToks con texto animado palabra por palabra.</small>
          </div>
        </Tilt>
        <Tilt className="sc-wide">
          <Timeline />
          <div className="sc-cap">
            <b>Edición completa</b>
            <small>Cortes, ritmo, música, transiciones y versiones para cada red.</small>
          </div>
        </Tilt>
      </div>

      {items.length > 0 && (
        <>
          <h3 className="sc-real">Trabajos reales</h3>
          <div className="sc-real-grid">
            {items.map((it) => (
              <Tilt key={it.id}>
                {it.kind === "antes_despues" && it.before_url ? (
                  <BeforeAfter before={it.before_url} after={it.media_url} label={it.title} />
                ) : it.kind === "video" ? (
                  <video src={it.media_url} controls playsInline preload="none" className="sc-media" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={it.media_url} alt={it.title} loading="lazy" className="sc-media" />
                )}
                <div className="sc-cap">
                  <b>{it.title}</b>
                </div>
              </Tilt>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
