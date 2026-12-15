import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import LoopVideo from "@/components/LoopVideo";
import { getServices, priceLabel, type Area } from "@/lib/services";
import { clip, img } from "@/lib/media";
import Icon from "@/components/Icon";

export const metadata = { title: "Servicios y precios — VYRA STUDIO" };
export const dynamic = "force-dynamic";

const AREAS: {
  key: Area;
  num: string;
  title: React.ReactNode;
  text: string;
  includes: string[];
  media: { kind: "img"; src: string; alt: string } | { kind: "video"; src: string; alt: string };
}[] = [
  {
    key: "studio",
    num: "01 · Estudio",
    title: (
      <>
        Edición de video <em>y foto</em>
      </>
    ),
    text: "Nos mandas tus clips como salen del celular y te los regresamos listos para publicar en cada red.",
    includes: ["Cortes y ritmo", "Subtítulos animados", "Color y audio", "Formato 9:16, 1:1 y 16:9", "Difuminado de rostros", "Retoque de fotos"],
    media: { kind: "video", src: clip("hablando"), alt: "Creadora grabando un video vertical" },
  },
  {
    key: "management",
    num: "02 · Gestión",
    title: (
      <>
        Manejo de redes <em>y crecimiento</em>
      </>
    ),
    text: "Planeamos tu contenido contigo, publicamos a tiempo y cada mes te mostramos qué funcionó en tus propias cuentas.",
    includes: ["Diagnóstico de tu perfil", "Calendario semanal", "Publicación", "Respuesta a comentarios", "Reporte mensual"],
    media: { kind: "img", src: img("socialEquipo", 1000, 750), alt: "Equipo planeando contenido en una laptop" },
  },
  {
    key: "platform",
    num: "03 · Plataforma",
    title: (
      <>
        Tu página <em>de suscripciones</em>
      </>
    ),
    text: "Tu página con tu imagen y tus planes. Tus fans pagan en su moneda y reciben su acceso privado al instante.",
    includes: ["Tú pones el precio", "Tarjeta o cripto", "Acceso automático", "Panel de ganancias"],
    media: { kind: "img", src: img("heroTelefono", 1000, 750), alt: "Creadora grabándose con su teléfono" },
  },
];

export default async function Servicios() {
  const services = await getServices();
  return (
    <div className="v-page">
      <SiteHeader />
      <main className="v-wrap">
        <section className="sv-hero">
          <div>
            <p className="v-eyebrow">Servicios y precios</p>
            <h1 className="v-h1">
              Todo lo que necesitas para <em>crecer</em>, en un solo equipo.
            </h1>
            <p className="v-lead">
              Contrata solo lo que necesitas, mes a mes. Crea tu cuenta gratis y pide cualquier servicio desde
              tu panel.
            </p>
            <div className="v-actions">
              <Link className="v-btn v-btn-accent" href="/creadoras">
                Crear mi cuenta <Icon name="arrow" />
              </Link>
              <Link className="v-btn v-btn-ghost" href="/panel">
                Ya tengo cuenta
              </Link>
            </div>
            <nav className="sv-nav" aria-label="Áreas">
              <a href="#studio">Edición</a>
              <a href="#management">Redes</a>
              <a href="#platform">Tu página</a>
            </nav>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sv-hero-img" src={img("estudio", 1100, 880)} alt="Sesión de fotos en estudio" />
        </section>

        {AREAS.map((a) => {
          const list = services.filter((s) => s.area === a.key);
          return (
            <section className="sv-area" id={a.key} key={a.key}>
              <div className="sv-area-media">
                {a.media.kind === "video" ? (
                  <LoopVideo src={a.media.src} label={a.media.alt} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.media.src} alt={a.media.alt} loading="lazy" />
                )}
              </div>
              <div>
                <p className="v-num">{a.num}</p>
                <h2 className="v-h2">{a.title}</h2>
                <p className="v-text">{a.text}</p>
                <ul className="sv-includes">
                  {a.includes.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <div className="sv-items">
                  {list.map((s) => (
                    <div className="sv-item" key={s.id}>
                      <div>
                        <b>{s.name}</b>
                        {s.description && <p>{s.description}</p>}
                      </div>
                      <div className="sv-price">
                        <strong>{priceLabel(s.price_usd)}</strong>
                        {s.price_usd !== null && <small>precio base</small>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}

        <section className="v-cta">
          <div className="v-cta-in" style={{ backgroundImage: `url(${img("camara", 1600, 800)})` }}>
            <div className="v-cta-copy">
              <h2 className="v-h2">
                ¿No sabes por dónde <em>empezar</em>?
              </h2>
              <p>Crea tu cuenta gratis y cuéntanos qué necesitas desde tu panel. Te respondemos con una propuesta.</p>
              <Link className="v-btn v-btn-light" href="/creadoras">
                Empezar con VYRA <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
        <div style={{ height: 80 }} />
      </main>
    </div>
  );
}
