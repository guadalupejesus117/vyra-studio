import LegalPage from "@/components/LegalPage";

const ADULT = process.env.NEXT_PUBLIC_ADULT_MODE === "1";

export const metadata = { title: "Normas de la comunidad — VYRA STUDIO" };

export default function Page() {
  return (
    <LegalPage title="Normas de la comunidad y derechos de autor">
      <h3>Qué se puede publicar</h3>
      <p>
        Contenido propio de la creadora: detrás de cámaras, tutoriales, rutinas, arte, música, consejos,
        comunidad privada y similares. La creadora debe ser titular del contenido o tener permiso para usarlo.
      </p>
      <h3>Prohibido siempre</h3>
      <p>
        Cualquier contenido con menores o que lo aparente; contenido sin consentimiento de las personas que
        aparecen; violencia, odio o acoso; contenido ilegal en el país de la creadora o del comprador;
        imágenes, personajes o marcas de terceros sin licencia (por ejemplo, personajes de caricaturas
        famosas).{!ADULT && " Tampoco se permite contenido sexual explícito."}
      </p>
      {ADULT && (
        <>
          <h3>Registro de edad y consentimiento (18 U.S.C. 2257)</h3>
          <p>
            Cada creador debe entregar a VYRA identificación oficial vigente de sí mismo y de toda persona que
            aparezca en su contenido explícito, junto con su consentimiento firmado, antes de publicar.
          </p>
        </>
      )}
      <h3>Denuncias y derechos de autor (DMCA)</h3>
      <p>
        Para reportar contenido que infringe tus derechos o estas normas, escríbenos al correo de contacto con el
        enlace y la explicación. Retiramos el contenido mientras lo revisamos.
      </p>
    </LegalPage>
  );
}
