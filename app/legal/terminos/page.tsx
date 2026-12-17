import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Términos y condiciones — Enlazo Studio" };

export default function Page() {
  return (
    <LegalPage title="Términos y condiciones">
      <h3>1. Quiénes somos</h3>
      <p>Enlazo Studio (“Enlazo”) es una agencia para creadoras de contenido: ofrece edición de video, manejo de redes y crecimiento, y una plataforma donde las creadoras venden suscripciones a su comunidad privada.</p>
      <h3>2. Edad mínima</h3>
      <p>Debes tener al menos 18 años (o la mayoría de edad de tu país, si es mayor) para registrarte, suscribirte o publicar. Podemos pedir verificación de identidad y edad en cualquier momento y cerrar cuentas que no la superen.</p>
      <h3>3. Suscripciones y cobros</h3>
      <p>Las suscripciones se cobran por adelantado cada periodo (normalmente 30 días) y se renuevan solas hasta que las canceles. Los pagos los procesa un procesador externo, que aparece en tu estado de cuenta. Puedes cancelar la renovación en tu panel; conservas el acceso hasta el fin del periodo pagado.</p>
      <h3>4. Acceso al contenido</h3>
      <p>El acceso es personal e intransferible. Compartir enlaces de invitación, grabar o redistribuir el contenido está prohibido y causa la cancelación sin reembolso.</p>
      <h3>5. Creadores</h3>
      <p>Los creadores declaran ser mayores de edad, ser titulares de los derechos de su contenido y contar con el consentimiento documentado de toda persona que aparezca en él. Enlazo cobra una comisión sobre cada venta; el resto se deposita al creador automáticamente con Stripe o según el calendario acordado.</p>
      <h3>6. Contenido prohibido</h3>
      <p>Consulta la <a href="/legal/contenido">Normas de la comunidad</a>. Enlazo puede retirar contenido y suspender cuentas que la incumplan.</p>
      <h3>7. Responsabilidad</h3>
      <p>La plataforma se ofrece “tal cual”. Enlazo no responde por el contenido publicado por los creadores más allá de lo que exija la ley.</p>
      <h3>8. Contacto</h3>
      <p>Para soporte, cancelaciones o reclamaciones escribe al correo de contacto publicado en el sitio.</p>
    </LegalPage>
  );
}
