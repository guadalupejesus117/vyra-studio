import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Normas de la comunidad — Enlazo Studio" };

export default function Page() {
  return (
    <LegalPage title="Normas de la comunidad y derechos de autor">
      <h3>Qué se publica en Enlazo</h3>
      <p>
        En Enlazo la creadora solo publica su página de venta: unas fotos de presentación, sus redes, una
        descripción y sus precios. Enlazo no aloja el contenido que vende: ese vive en el canal o grupo de
        Telegram de la creadora, que es responsable de él y debe cumplir estas mismas normas. Las fotos de la
        página deben ser propias o con permiso para usarlas, y nunca con desnudos.
      </p>
      <h3>Prohibido siempre</h3>
      <p>
        Cualquier contenido con menores o que lo aparente; contenido sin consentimiento de las personas que
        aparecen; violencia, odio o acoso; contenido ilegal en el país de la creadora o del comprador;
        imágenes, personajes o marcas de terceros sin licencia (por ejemplo, personajes de caricaturas
        famosas). El contenido para adultos solo se permite en páginas de la categoría +18.
      </p>
      <>
          <h3>Creadoras de la categoría +18 (18 U.S.C. 2257)</h3>
          <p>
            Sus páginas piden confirmar la edad antes de entrar y se cobran con procesadores que aceptan ese
            contenido (nunca con Stripe).
            Cada creador debe entregar a Enlazo identificación oficial vigente de sí mismo y de toda persona que
            aparezca en su contenido explícito, junto con su consentimiento firmado, antes de publicar.
          </p>
      </>
      <h3>Denuncias y derechos de autor (DMCA)</h3>
      <p>
        Para reportar contenido que infringe tus derechos o estas normas, escríbenos al correo de contacto con el
        enlace y la explicación. Retiramos el contenido mientras lo revisamos.
      </p>
    </LegalPage>
  );
}
