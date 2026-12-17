import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import SiteHeader from "@/components/SiteHeader";
import ThemeFrame from "@/components/ThemeFrame";
import CreatorProfile from "@/components/CreatorProfile";
import Icon from "@/components/Icon";
import { EXAMPLES, getExample } from "@/lib/examples";

export function generateStaticParams() {
  return EXAMPLES.map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const ex = getExample((await params).slug);
  return { title: ex ? `Página de ejemplo: ${ex.label} — Enlazo` : "Enlazo Studio", robots: { index: false } };
}

export default async function ExamplePage({ params }: { params: Promise<{ slug: string }> }) {
  const ex = getExample((await params).slug);
  if (!ex) notFound();
  const fromPrice = Math.min(...ex.plans.map((p) => p.priceUsd));

  return (
    <ThemeFrame theme={ex.profile.theme}>
      <SiteHeader />
      <div className="ex-banner" role="note">
        <span className="ex-tag">Ejemplo</span>
        <span>
          Página de muestra para <b>{ex.label.toLowerCase()}</b>. No es una creadora real: así podría verse la tuya.
        </span>
        <Link href="/creadoras" className="ex-banner-cta">
          Quiero mi página <Icon name="arrow" size={14} />
        </Link>
      </div>
      <main className="cp-wrap">
        <CreatorProfile
          c={{ ...ex.profile, fromPrice: null }}
          plans={
            <div>
              <p className="pay-note">Tú decides tus precios. Quien paga (con tarjeta o cripto, en su moneda) recibe su invitación a tu Telegram privado al instante.</p>
              <div className="plans-grid">
                {ex.plans.map((p) => (
                  <div className="plan-card" key={p.name}>
                    <div>
                      <div className="plan-name">{p.name}</div>
                      <div className="plan-sub">{p.detail} · cada 30 días</div>
                    </div>
                    <div className="plan-right">
                      <div className="plan-price">
                        ${p.priceUsd}
                        <small> USD/mes</small>
                      </div>
                      <Link className="button button-primary" href="/creadoras">
                        Crear la mía <Icon name="arrow" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
              <p className="ex-foot">Desde ${fromPrice} USD al mes en este ejemplo.</p>
            </div>
          }
        />
        <nav className="ex-more" aria-label="Otros ejemplos">
          <span>Ver otros ejemplos:</span>
          {EXAMPLES.filter((e) => e.slug !== ex.slug).map((e) => (
            <Link key={e.slug} href={`/ejemplo/${e.slug}`} className="chip">
              {e.label}
            </Link>
          ))}
        </nav>
      </main>
    </ThemeFrame>
  );
}
