# Poner VYRA STUDIO en línea y cobrando — paso a paso

> ¿Primero quieres entender cómo funciona el negocio? Lee **GUIA.md**.

Hay dos etapas:

- **Etapa A (hoy, ~30 min):** la web en línea con **todo funcionando** y la
  **pasarela de prueba**: el flujo de cobro es el real (página de pago → aviso
  firmado del procesador → activación en el servidor → acceso → renovación →
  vencimiento → pago al creador), pero con tarjetas de prueba.
- **Etapa B — Stripe (1 día):** creas tu cuenta de Stripe, pegas 3 variables y
  empieza a cobrar dinero real en la moneda de cada fan. No hay que tocar código.
- **Etapa C (opcional, apagada):** CCBill, solo si algún día activas el modo +18.

---

## ETAPA A

### A1. Base de datos (Supabase)
1. Supabase → tu proyecto → **SQL Editor** → **New query**.
2. Pega **todo** `supabase/schema.sql` → **Run** → debe decir *Success*.
   (Se puede ejecutar las veces que quieras.)

### A2. Publicar la web (Vercel)
1. https://vercel.com → **Sign up with GitHub** → **Add New → Project** →
   `vyra-studio` → **Import**.
2. **Environment Variables** (copia y pega):

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase → API Keys → **publishable** (`sb_publishable_…`) |
| `SUPABASE_SECRET_KEY` | Supabase → API Keys → **secret** (`sb_secret_…`) |
| `NEXT_PUBLIC_SITE_URL` | tu dirección final, ej. `https://vyra-studio.vercel.app` |
| `CARD_PROVIDER` | `sandbox` |
| `PAYMENT_WEBHOOK_SECRET` | un texto largo al azar (ej. 40 letras/números) |
| `CRON_SECRET` | otro texto largo al azar |

   > `CARD_PROVIDER=sandbox` es **solo para probar**. Antes de anunciar la web a
   > fans reales cámbialo a `stripe` (Etapa B) o a `off` (solo cripto): con
   > `sandbox` la tarjeta de prueba 4242… da acceso sin cobrar.

3. **Deploy**. La tarea diaria (renovaciones y vencimientos) ya queda
   programada sola por `vercel.json` (todos los días 9:00 UTC).

### A3. Decirle a Supabase tu dirección
Supabase → **Authentication → URL Configuration**:
- **Site URL**: tu dirección de Vercel
- **Redirect URLs**: `https://TU-DIRECCION/**`

### A4. Hacerte administrador
1. En tu web: **Iniciar sesión → Regístrate**.
2. Supabase → SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'TU-CORREO';
   ```

### A5. Telegram (para dar y quitar acceso solo)
1. En Telegram habla con **@BotFather** → `/newbot` → copia el **token**.
2. En Vercel agrega `TELEGRAM_BOT_TOKEN` = el token y
   `TELEGRAM_WEBHOOK_SECRET` = un texto largo al azar → **Redeploy**.
3. En tu web: **Admin → Resumen → Conectar bot de Telegram**.
4. Cada creador agrega el bot como **administrador** de su canal privado y pone el
   **ID del canal** (empieza con `-100…`) en su panel. Para saber el ID: reenviar
   un mensaje del canal a **@userinfobot**.

Sin el bot, el comprador recibe el enlace general del canal (funciona, pero no se
le puede sacar automáticamente al vencer).

### A6. Prueba completa (10 min)
- [ ] Cuenta 2: **Mi panel → Publicar mi perfil** → queda "en revisión".
- [ ] Admin: **Creadores → Aprobar** → aparece en /explorar.
- [ ] Cuenta 3: entra al creador → marca "Acepto los Términos" → **Suscribirse** →
      tarjeta `4000 0000 0000 0002` (rechaza) y luego `4242 4242 4242 4242` (aprueba).
- [ ] Ves "Pago aprobado" y el botón de Telegram. En Admin aparecen la venta y la comisión.
- [ ] La creadora ve **Mis ganancias**. Admin → **Pagos a creadores → Registrar**.
- [ ] Comprador: **Cancelar renovación** → al llegar la fecha se le retira el acceso.

---

## ETAPA B — Cobro real con Stripe

Los pasos con capturas de dónde está cada botón están en **GUIA.md → sección 4**.
Resumen técnico:

| Variable en Vercel | Valor |
|---|---|
| `CARD_PROVIDER` | `stripe` |
| `STRIPE_SECRET_KEY` | `sk_test_…` (pruebas) o `sk_live_…` (real) |
| `STRIPE_WEBHOOK_SECRET` | `whsec_…` del webhook |

- Webhook: `https://TU-DIRECCION/api/payments/webhook/stripe` con los eventos
  `checkout.session.completed`, `invoice.paid`, `invoice.payment_failed`,
  `customer.subscription.updated`, `customer.subscription.deleted`,
  `charge.refunded`, `charge.dispute.created`.
- Activar **Adaptive Pricing** (cobro en la moneda del fan) y **Connect → Express**.
- Precios: se cobran en USD; Stripe muestra y cobra el equivalente local.
- Comisión: con Connect se usa *destination charge* + `application_fee_percent`
  (la comisión de cada creadora). Sin Connect, todo entra a tu cuenta y la parte
  de la creadora queda como saldo para pagarle por PayPal/cripto.
- Cancelar la renovación desde el panel del fan la cancela también en Stripe.

Prueba con `sk_test_`: tarjeta `4242 4242 4242 4242`; rechazo `4000 0000 0000 0002`.

---

## ETAPA C — (Opcional, apagada) Cobro +18 con CCBill

Para creadoras de la categoría +18: `ADULT_CARD_PROVIDER=ccbill` (o `verotel` con
`VEROTEL_SHOP_ID` y `VEROTEL_SIGNATURE_KEY`). Cripto para todas: `CRYPTO_PROVIDER=nowpayments`
con `NOWPAYMENTS_API_KEY` y `NOWPAYMENTS_IPN_SECRET`. El orden completo para publicar hoy
está en **GUIA.md, sección 0**.

Stripe y PayPal **no aceptan contenido +18**; congelan la cuenta. CCBill sí.

### Lo que tú tienes que tramitar (no lo puedo hacer yo)
1. **Solicitar cuenta de comerciante** en https://ccbill.com (Merchant → Apply).
   Piden: datos de tu **empresa o persona física con actividad**, identificación,
   cuenta bancaria, la **URL de tu web ya publicada** con Términos, Privacidad,
   Reembolsos, 2257 y verificación de edad visibles (ya están en `/legal/...`,
   pero que los revise un abogado). La aprobación suele tardar **semanas**.
2. Cuando te aprueben, en el **CCBill Admin Portal**:
   - Anota tu **Client Account Number** y **Subaccount**.
   - Pide/obtén tu **Salt (encryption key)** (Account Info, o soporte de CCBill).
   - Crea un **FlexForm** con **Dynamic Pricing** activado → anota su **FlexForm ID**.
     URL de aprobación: `https://TU-DIRECCION/panel`.
   - **Webhooks**: URL `https://TU-DIRECCION/api/payments/webhook/ccbill?key=TU-CLAVE`,
     formato **JSON**, todos los eventos (NewSaleSuccess, NewSaleFailure,
     RenewalSuccess, RenewalFailure, Cancellation, Expiration, Refund, Chargeback…).
3. En Vercel cambia/agrega y haz **Redeploy**:

| Variable | Valor |
|---|---|
| `ADULT_CARD_PROVIDER` | `ccbill` |
| `CCBILL_CLIENT_ACCNUM` | tu Client Account Number |
| `CCBILL_CLIENT_SUBACC` | tu Subaccount |
| `CCBILL_FLEXFORM_ID` | el ID del FlexForm |
| `CCBILL_SALT` | tu Salt |
| `CCBILL_WEBHOOK_KEY` | la misma `TU-CLAVE` que pusiste en la URL del webhook |

4. Haz una compra real pequeña con tu tarjeta y revísala en Admin → Suscripciones y pagos.

CCBill cobra en la moneda del comprador, hace los re-cobros mensuales, maneja
impuestos y contracargos (Merchant of Record) y te liquida en USD. Nuestro
servidor solo acepta sus avisos desde las IPs oficiales de CCBill y con tu clave.

### También recomendado antes de cobrar real
- **Verificación de edad con proveedor** (Veriff o Yoti): hoy queda registrada la
  autodeclaración con fecha, IP y navegador. Algunos países/estados exigen
  verificación con documento.
- **Payouts**: cuenta en **Paxum** (o transferencia) para pagar a creadores; el
  panel calcula el saldo y registras cada pago.
- **Correo propio** en Supabase (Authentication → SMTP) para que los correos no
  caigan en spam.
- Revisión legal de `/legal/terminos`, `/legal/privacidad`, `/legal/reembolsos`,
  `/legal/contenido`.

---

## Cómo funciona el cobro (para que lo entiendas)
1. El comprador pulsa **Suscribirse** → el servidor crea una *sesión de pago* y lo
   manda a la página del procesador (prueba o CCBill).
2. El comprador paga **en la página del procesador** (VYRA nunca ve la tarjeta).
3. El procesador manda un **aviso (webhook)** a VYRA. El servidor verifica que sea
   auténtico (firma o IP+clave) y recién ahí **activa la suscripción 30 días**,
   registra el pago, calcula la **comisión** y crea la **invitación de Telegram**.
4. Cada mes el procesador **re-cobra** y avisa → se extiende el acceso.
5. Si cancela, no paga, pide reembolso o hace contracargo → se **retira el acceso**.
6. El navegador **no puede** crear suscripciones ni pagos por su cuenta (bloqueado
   en la base de datos).
