"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/Icon";
import LoopVideo from "@/components/LoopVideo";
import { clip, img } from "@/lib/media";

// "Demostraciones": muestras interactivas de lo que hace el estudio de Enlazo, hechas con
// fotos y videos de stock con licencia libre (lib/media.ts). Los trabajos reales los sube
// el dueño desde /admin (Portafolio) y aparecen abajo automáticamente.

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
      <BaControls pos={pos} setPos={setPos} />
    </div>
  );
}

function BaControls({ pos, setPos }: { pos: number; setPos: (n: number) => void }) {
  return (
    <>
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
    </>
  );
}

// Corrección de color sobre video real: la mitad "antes" es el mismo video visto a
// través de un filtro que imita la imagen plana de un celular sin editar.
function ColorGrade() {
  const [pos, setPos] = useState(50);
  return (
    <div className="ba ba-video" style={{ ["--pos" as string]: `${pos}%` }}>
      <LoopVideo src={clip("vestido")} label="Video de demostración con corrección de color" />
      <div className="ba-flat" aria-hidden="true" />
      <BaControls pos={pos} setPos={setPos} />
    </div>
  );
}

function FaceBlur() {
  const [on, setOn] = useState(true);
  return (
    <div className="fb">
      <div className="fb-move">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img("retrato", 900, 980)} alt="Retrato de demostración con el rostro difuminado" loading="lazy" />
        <div className={`fb-box${on ? " on" : ""}`} aria-hidden="true">
          <div className="fb-blur" />
          <span className="fb-label">ROSTRO DIFUMINADO</span>
        </div>
      </div>
      <button type="button" className="fb-toggle" onClick={() => setOn(!on)} aria-pressed={on}>
        <Icon name={on ? "eyeOff" : "eye"} size={14} /> {on ? "Difuminado activado" : "Ver sin difuminar"}
      </button>
    </div>
  );
}

function Formats() {
  const [f, setF] = useState<"v" | "s" | "h">("v");
  const names = { v: "9:16 · Reels y TikTok", s: "1:1 · Feed", h: "16:9 · YouTube" };
  return (
    <div className="fmt">
      <div className="fmt-stage">
        <div className={`fmt-frame fmt-${f}`}>
          <LoopVideo src={clip("tripode")} label="El mismo video recortado para cada red" />
        </div>
      </div>
      <div className="fmt-tabs" role="tablist" aria-label="Formato">
        {(Object.keys(names) as (keyof typeof names)[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={f === k} className={f === k ? "on" : ""} onClick={() => setF(k)}>
            {names[k]}
          </button>
        ))}
      </div>
    </div>
  );
}

const THUMBS = ["fit2", "estudio", "heroTelefono", "art2", "music3", "fit4"] as const;

function Timeline() {
  return (
    <div className="tl" aria-label="Ejemplo de línea de tiempo de edición">
      <div className="tl-view">
        <LoopVideo src={clip("aro")} label="Vista previa del video en edición" className="tl-video" />
        <span className="tl-time">00:06 / 00:30</span>
        <span className="tl-safe" aria-hidden="true" />
      </div>
      <div className="tl-tracks">
        <div className="tl-track v">
          {THUMBS.map((k, i) => (
            <i key={k} style={{ width: `${[18, 14, 20, 16, 14, 18][i]}%`, backgroundImage: `url(${img(k, 160, 90)})` }} />
          ))}
        </div>
        <div className="tl-track t">
          <i style={{ width: "26%", marginLeft: "6%" }}>Subtítulos</i>
          <i style={{ width: "30%" }}>Texto: 3 tips</i>
        </div>
        <div className="tl-track a">
          <svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true">
            <path d={Array.from({ length: 100 }, (_, i) => `M${i * 4} ${12 - (3 + ((i * 37) % 9))} V${12 + 3 + ((i * 53) % 8)}`).join(" ")} />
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
    <section className={`showcase v-section${inner ? "" : " v-wrap"}`} id="trabajo">
      <div className="v-head">
        <div>
          <p className="v-eyebrow">Demostraciones</p>
          <h2 className="v-h2">
            Tócalo y compara <em>antes y después</em>.
          </h2>
        </div>
        <p className="v-text">
          Así trabajamos el material que nos mandas. Estas demos usan videos y fotos de stock con licencia
          libre; los trabajos de clientes se muestran abajo cuando ellos lo autorizan.
        </p>
      </div>

      <div className="sc-grid">
        <Tilt className="sc-wide">
          <ColorGrade />
          <div className="sc-cap">
            <b>Color y luz</b>
            <small>Desliza la línea: a la izquierda, el video plano como sale del celular; a la derecha, corregido.</small>
          </div>
        </Tilt>
        <Tilt>
          <FaceBlur />
          <div className="sc-cap">
            <b>Rostro difuminado</b>
            <small>Ocultamos caras, tatuajes o placas cuando no quieres que se vean.</small>
          </div>
        </Tilt>
        <Tilt>
          <Formats />
          <div className="sc-cap">
            <b>Un video, cada red</b>
            <small>Entregamos versiones vertical, cuadrada y horizontal sin cortar lo importante.</small>
          </div>
        </Tilt>
        <Tilt className="sc-wide">
          <Timeline />
          <div className="sc-cap">
            <b>Edición completa</b>
            <small>Cortes, ritmo, música, textos y transiciones, revisados contigo antes de publicar.</small>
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
