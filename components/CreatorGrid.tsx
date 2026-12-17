"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { EXAMPLES } from "@/lib/examples";
import type { Creator } from "@/lib/data";
import Icon from "@/components/Icon";
import AgeGate from "@/components/AgeGate";

// Catálogo con buscador y filtro por categoría
export default function CreatorGrid({ creators }: { creators: Creator[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string | null>(null);
  // Las creadoras +18 solo aparecen en su propia sección, después de confirmar la edad
  const [adult, setAdult] = useState(false);
  const [askAge, setAskAge] = useState(false);
  const hasAdult = creators.some((c) => c.contentType === "adult");
  const cats = useMemo(
    () => Array.from(new Set(creators.map((c) => c.category).filter(Boolean))).sort(),
    [creators]
  );
  const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const shown = creators.filter(
    (c) =>
      (adult ? c.contentType === "adult" : c.contentType !== "adult") &&
      (!cat || c.category === cat) &&
      (!q || norm(`${c.displayName} ${c.username} ${c.bio} ${c.category}`).includes(norm(q)))
  );
  return (
    <>
      <div className="explore-tools">
        <input className="auth-input" placeholder="Buscar por nombre o tema…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className={`chip${!cat && !adult ? " on" : ""}`} onClick={() => { setCat(null); setAdult(false); }}>Todas</button>
        {cats.map((c) => (
          <button key={c} className={`chip${cat === c ? " on" : ""}`} onClick={() => setCat(c)}>{c}</button>
        ))}
        {hasAdult && (
          <button className={`chip chip-adult${adult ? " on" : ""}`} onClick={() => (adult ? setAdult(false) : setAskAge(true))}>
            +18
          </button>
        )}
      </div>
      {askAge && <AgeGate onConfirm={() => { setAdult(true); setAskAge(false); setCat(null); }} />}
      {creators.length === 0 ? (
        <div className="panel-empty">
          Muy pronto verás aquí a las primeras creadoras de Enlazo.{" "}
          <Link href="/creadoras" className="text-link">¿Eres creadora? Únete</Link>
          <span className="ex-inline">
            Mientras tanto, mira cómo se ve una página:{" "}
            {EXAMPLES.map((e, i) => (
              <span key={e.slug}>
                {i > 0 && " · "}
                <Link href={`/ejemplo/${e.slug}`} className="text-link">{e.label} (ejemplo)</Link>
              </span>
            ))}
          </span>
        </div>
      ) : (
        shown.length === 0 && <div className="panel-empty">No encontramos creadoras con esa búsqueda.</div>
      )}
        <div className="creator-grid">
          {shown.map((c) => (
            <Link
              key={c.username}
              href={`/creador/${c.username}`}
              className="creator-card"
            >
              <div className="cc-top">
                <div className="cc-av">
                  {c.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.avatarUrl} alt={c.displayName} />
                  ) : (
                    c.avatarChar
                  )}
                </div>
                {c.isVerified && <span className="cc-badge"><Icon name="check" size={11} /> Verificado</span>}
              </div>
              <div className="cc-name">{c.displayName}</div>
              <div className="cc-cat">
                {c.category} · {c.subscribers.toLocaleString()} suscriptores
              </div>
              <p className="cc-bio">{c.bio}</p>
              <div className="cc-foot">
                <span className="cc-price">
                  {c.plans.length > 1 ? "desde " : ""}$
                  {c.plans.length ? Math.min(...c.plans.map((p) => p.priceUsd)) : 5}
                  <small> USD</small>
                </span>
                <span className="cc-go">Ver perfil <Icon name="arrow" /></span>
              </div>
            </Link>
          ))}
        </div>
    </>
  );
}
