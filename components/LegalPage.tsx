import SiteHeader from "./SiteHeader";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="section-wrap inner-wrap">
        <div className="section-kicker">LEGAL</div>
        <h2 className="inner-title">{title}</h2>
        <div className="legal-doc">
          <p className="ce-hint">
            Última actualización: diciembre de 2026. Plantilla base: debe revisarla un abogado
            antes de cobrar con un procesador real.
          </p>
          {children}
        </div>
      </main>
    </>
  );
}
