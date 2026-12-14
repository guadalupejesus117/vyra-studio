import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Acuerdo de creadoras — VYRA STUDIO" };

export default function Page() {
  return (
    <LegalPage title="Acuerdo de creadoras">
      <h3>1. Objeto</h3>
      <p>La creadora usa VYRA para vender suscripciones a su contenido. VYRA cobra a los suscriptores a través de su procesador de pagos, entrega el acceso y paga a la creadora su parte.</p>
      <h3>2. Requisitos</h3>
      <p>La creadora es mayor de edad, entrega identificación oficial y selfie de verificación, y garantiza que toda persona que aparece en su contenido es mayor de edad y dio su consentimiento por escrito, que conserva y entrega a VYRA cuando se le solicite (18 U.S.C. 2257 y leyes locales).</p>
      <h3>3. Precios y comisión</h3>
      <p>La creadora fija sus precios. Sobre cada cobro aprobado, VYRA retiene la comisión indicada en el panel de la creadora en el momento del cobro (por defecto el porcentaje mostrado al aceptar este acuerdo). VYRA puede cambiar la comisión con 30 días de aviso.</p>
      <h3>4. Pagos a la creadora</h3>
      <p>El saldo (cobros aprobados − comisión − reembolsos y contracargos − pagos ya hechos) se paga al método indicado por la creadora, en la periodicidad que VYRA publique (por ejemplo, quincenal o mensual) y una vez que el procesador liquide los fondos a VYRA. La creadora es responsable de sus impuestos.</p>
      <h3>5. Contenido</h3>
      <p>Se aplica la Política de contenido. VYRA puede retirar contenido, suspender la página y retener saldos relacionados con contenido ilegal, fraude o contracargos.</p>
      <h3>6. Propiedad</h3>
      <p>El contenido sigue siendo de la creadora. Otorga a VYRA permiso para mostrar su nombre, foto y fotos de muestra para promocionar su página.</p>
      <h3>7. Terminación</h3>
      <p>Cualquiera de las partes puede terminar el acuerdo en cualquier momento. VYRA paga el saldo pendiente tras descontar reembolsos o contracargos posibles dentro de los 60 días siguientes.</p>
    </LegalPage>
  );
}
