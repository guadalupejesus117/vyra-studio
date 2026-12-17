import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Aviso de privacidad — Enlazo Studio" };

export default function Page() {
  return (
    <LegalPage title="Aviso de privacidad">
      <h3>Datos que guardamos</h3>
      <p>Correo, nombre público, rol, suscripciones, historial de pagos (monto, fecha, procesador; nunca el número completo de tu tarjeta), confirmación de edad (fecha, IP y navegador) y, si usas Telegram, tu identificador de Telegram para dar y quitar el acceso.</p>
      <h3>Para qué</h3>
      <p>Para darte acceso, cobrar y renovar, cumplir obligaciones legales (edad, fraude, contracargos) y pagar a los creadores.</p>
      <h3>Con quién se comparte</h3>
      <p>Con el procesador de pagos, el proveedor de verificación de edad, Supabase (base de datos) y Telegram, solo lo necesario para prestar el servicio.</p>
      <h3>Tus derechos</h3>
      <p>Puedes pedir acceso, corrección o eliminación de tus datos escribiendo al correo de contacto. Algunos registros (pagos, edad) se conservan el tiempo que exija la ley.</p>
    </LegalPage>
  );
}
