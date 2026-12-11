import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";
import { getCreators } from "@/lib/data";
import { isSupabaseReady } from "@/lib/supabaseClient";

export const metadata = { title: "Explorar creadores — VYRA STUDIO" };
export const dynamic = "force-dynamic";

export default async function Explorar() {
  const creators = await getCreators();
  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">EXPLORAR</div>
        <h2 className="inner-title">
          Descubre <span className="gradient-text">creadores</span>
        </h2>
        {!isSupabaseReady && (
          <div className="demo-banner">
            Mostrando creadores de ejemplo · conecta Supabase para datos reales.
          </div>
        )}
        <div className="creator-grid">
          {creators.map((c) => (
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
                {c.isVerified && <span className="cc-badge">✓ Verificado</span>}
              </div>
              <div className="cc-name">{c.displayName}</div>
              <div className="cc-cat">
                {c.category} · {c.subscribers.toLocaleString()} suscriptores
              </div>
              <p className="cc-bio">{c.bio}</p>
              <div className="cc-foot">
                <span className="cc-price">
                  ${c.plans[0]?.priceUsd ?? 5}
                  <small>/mes</small>
                </span>
                <span className="cc-go">Ver perfil ↗</span>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
