import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Reembolsos y cancelaciones — Enlazo Studio" };

export default function Page() {
  return (
    <LegalPage title="Reembolsos y cancelaciones">
      <h3>Cancelar</h3>
      <p>Desde <a href="/panel">Mi panel</a> puedes apagar la renovación automática cuando quieras. No se te volverá a cobrar y conservas el acceso hasta el final del periodo pagado.</p>
      <h3>Reembolsos</h3>
      <p>Por tratarse de contenido digital de acceso inmediato, los pagos no son reembolsables salvo cobro duplicado, error técnico que impida el acceso o lo que exija la ley de tu país. Escríbenos dentro de los 7 días siguientes al cobro.</p>
      <h3>Contracargos</h3>
      <p>Si abres un contracargo con tu banco, el acceso se retira de inmediato mientras se resuelve.</p>
    </LegalPage>
  );
}
