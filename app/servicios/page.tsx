import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import LoopVideo from "@/components/LoopVideo";
import { ALL_ACCESS_NAME, getServices, priceLabel, unitLabel, type Area } from "@/lib/services";
import { clip, img } from "@/lib/media";
import Icon from "@/components/Icon";

export const metadata = { title: "Servicios y precios — Enlazo Studio" };

const PEDIR = "/login?next=/panel%23servicios";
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
    key: "telegram",
    num: "01 · Telegram",
    title: (
      <>
        Bots y administración <em>de Telegram</em>
      </>
    ),
    text: "Automatizamos tu canal o grupo privado para que entre quien paga y salga quien ya no paga. Si quieres, también lo administramos por ti.",
    includes: ["Entrada automática al pagar", "Salida automática al vencer", "Invitaciones de un solo uso", "Mensajes de bienvenida", "Moderación y publicaciones", "Privacidad de tu cuenta"],
    media: { kind: "img", src: img("socialFeed", 1000, 750), alt: "Persona revisando su teléfono" },
  },
  {
    key: "studio",
    num: "02 · Edición",
    title: (
      <>
        Edición de video <em>y foto</em>
      </>
    ),
    text: "Nos mandas tus videos como salen del celular y te los regresamos listos: con rostros tapados si lo pides, recortados y editados.",
    includes: ["Difuminado de rostros", "Recortes y cortes", "Subtítulos", "Color y audio", "Formato 9:16, 1:1 y 16:9", "Retoque de fotos"],
    media: { kind: "video", src: clip("hablando"), alt: "Creadora grabando un video vertical" },
  },
  {
    key: "platform",
    num: "03 · Tu página",
    title: (
      <>
        Tu página <em>de venta</em>
      </>
    ),
    text: "Dos formas de tener tu página. Vender con Enlazo no tiene mensualidad: solo pagas una comisión cuando vendes, y el bot cuida tu Telegram. Si solo quieres tu página con tus fotos y redes, sin cobros, es la básica de $5 al mes.",
    includes: ["Vender con Enlazo: sin mensualidad, comisión por venta", "Cobro automático y bot de Telegram", "Básica: $5 al mes, fotos, redes y enlaces", "Panel para armarla tú misma"],
    media: { kind: "img", src: img("heroTelefono", 1000, 750), alt: "Creadora grabándose con su teléfono" },
  },
];

export default async function Servicios() {
  const all = await getServices();
  const total = all.find((s) => s.name === ALL_ACCESS_NAME) ?? null;
  const services = all.filter((s) => s.name !== ALL_ACCESS_NAME);
  return (
    <div className="v-page">
      <SiteHeader />
      <main className="v-wrap">
        <section className="sv-hero">
          <div>
            <p className="v-eyebrow">Servicios y precios</p>
            <h1 className="v-h1">
              Bots de Telegram y edición, <em>para quien los necesite</em>.
            </h1>
            <p className="v-lead">
              No tienes que vender en Enlazo para contratarnos. Crea tu cuenta gratis, elige el servicio y te
              respondemos con fecha y precio desde tu panel.
            </p>
            <div className="v-actions">
              <Link className="v-btn v-btn-accent" href={PEDIR}>
                Pedir un servicio <Icon name="arrow" />
              </Link>
              <Link className="v-btn v-btn-ghost" href="/creadoras">
                Quiero vender mi Telegram
              </Link>
            </div>
            <nav className="sv-nav" aria-label="Áreas">
              <a href="#telegram">Telegram</a>
              <a href="#studio">Edición</a>
              <a href="#platform">Tu página</a>
            </nav>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="sv-hero-img" src={img("editMonitor", 1100, 880)} alt="Edición de video en una computadora" />
        </section>

        {total && (
          <section className="sv-total" id="acceso-total">
            <div>
              <p className="v-eyebrow">Plan todo incluido</p>
              <h2 className="v-h2">
                {total.name}, <em>sin pagar por separado</em>.
              </h2>
              <p className="v-text">{total.description}</p>
              <ul className="sv-includes">
                <li>Página de venta con cobro automático</li>
                <li>Bot de acceso y bots a la medida</li>
                <li>Administración de tu Telegram</li>
                <li>Difuminado de rostros</li>
                <li>Recortes y cortes</li>
                <li>Edición completa</li>
              </ul>
              <p className="sv-total-note">La cantidad de videos al mes la acordamos contigo al empezar.</p>
            </div>
            <div className="sv-total-price">
              <strong>${Number(total.price_usd)}</strong>
              <span>USD al mes</span>
              <Link className="v-btn v-btn-accent" href={PEDIR}>
                Quiero el acceso total <Icon name="arrow" />
              </Link>
            </div>
          </section>
        )}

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
                        {s.price_usd !== null && <small>{unitLabel(s.price_unit)}</small>}
                      </div>
                    </div>
                  ))}
                </div>
                <Link className="v-under" href={PEDIR} style={{ marginTop: 22 }}>
                  Pedir este servicio <Icon name="arrow" />
                </Link>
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
              <Link className="v-btn v-btn-light" href={PEDIR}>
                Contarles qué necesito <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>
        <div style={{ height: 80 }} />
      </main>
    </div>
  );
}
