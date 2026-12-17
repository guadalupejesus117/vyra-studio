import CreatorGrid from "@/components/CreatorGrid";
import SiteHeader from "@/components/SiteHeader";
import { getCreators } from "@/lib/data";
import { isSupabaseReady } from "@/lib/supabaseClient";

export const metadata = { title: "Explorar creadores — Enlazo Studio" };
export const dynamic = "force-dynamic";

export default async function Explorar() {
  const creators = await getCreators();
  const totalSubs = creators.reduce((n, c) => n + (c.subscribers || 0), 0);
  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">EXPLORAR</div>
        <h2 className="inner-title">
          Descubre <span className="gradient-text">creadores</span>
        </h2>
        {/* Contador real: solo aparece cuando ya hay suficientes creadoras activas de verdad. */}
        {isSupabaseReady && creators.length >= 3 && (
          <p className="real-count">
            {creators.length} creadoras activas · {totalSubs.toLocaleString("es-MX")} suscripciones en total
          </p>
        )}
        {!isSupabaseReady && (
          <div className="demo-banner">
            Mostrando creadores de ejemplo · conecta Supabase para datos reales.
          </div>
        )}
        <CreatorGrid creators={creators} />
      </main>
    </>
  );
}
