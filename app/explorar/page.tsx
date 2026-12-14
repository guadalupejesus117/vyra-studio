import CreatorGrid from "@/components/CreatorGrid";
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
        <CreatorGrid creators={creators} />
      </main>
    </>
  );
}
