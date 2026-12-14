import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { AREA_LABEL, getServices, priceLabel, type Area } from "@/lib/services";
import Icon from "@/components/Icon";

export const metadata = { title: "Servicios — VYRA STUDIO" };
export const dynamic = "force-dynamic";

const AREAS: { key: Area; text: string }[] = [
  { key: "platform", text: "Herramientas para tu página y tus suscripciones." },
  { key: "studio", text: "Producción y edición profesional de tu contenido." },
  { key: "management", text: "Gestionamos tu perfil y tu crecimiento." },
];

export default async function Servicios() {
  const services = await getServices();
  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">SERVICIOS</div>
        <h2 className="inner-title">
          Lo que <span className="gradient-text">hacemos por ti</span>
        </h2>
        <p className="hero-lead">
          Crea tu cuenta de creador y pide cualquier servicio desde tu panel.{" "}
          <Link className="under-link" href="/panel">
            Ir a mi panel <Icon name="arrow" />
          </Link>
        </p>
        {AREAS.map((a) => {
          const list = services.filter((s) => s.area === a.key);
          if (!list.length) return null;
          return (
            <section key={a.key} style={{ marginTop: 34 }}>
              <h3 className="panel-section-title">{AREA_LABEL[a.key]}</h3>
              <p className="ce-intro">{a.text}</p>
              <div className="sub-list">
                {list.map((s) => (
                  <div className="sub-row" key={s.id}>
                    <div className="sub-main">
                      <div className="sub-name">{s.name}</div>
                      {s.description && <div className="sub-meta">{s.description}</div>}
                    </div>
                    <span className="sub-pill">{priceLabel(s.price_usd)}</span>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </main>
    </>
  );
}
