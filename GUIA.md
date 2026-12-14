# Guía de VYRA STUDIO (para el dueño)

Lenguaje sencillo, sin tecnicismos. Si solo lees una cosa, lee la **sección 1**.

---

## 1. Cómo funciona el negocio en 1 minuto

1. **La creadora** se registra en tu web, arma su página (foto, fotos de muestra,
   descripción), pone sus **planes y precios**, verifica que es mayor de edad y
   dice a dónde le depositas.
2. **Tú** (desde **Admin**) revisas su identidad y la **apruebas**. Su página se
   publica y ella comparte su enlace en sus redes.
3. **El fan** entra a su página, elige un plan y **paga con tarjeta** en la
   página del procesador de pagos (en su moneda).
4. El procesador le avisa a tu web que el pago entró. Tu web **activa la
   suscripción** y le da al fan su **acceso al canal privado de Telegram**.
5. Cada mes el procesador **vuelve a cobrar solo**. Si el fan cancela o su
   tarjeta falla, **pierde el acceso** automáticamente.
6. De cada cobro, **VYRA se queda su comisión** y el resto es **saldo de la
   creadora**. Tú le pagas su saldo (por ejemplo cada 15 días) y lo registras en
   **Admin → Pagos a creadores**.

### El dinero, con un ejemplo
Un fan paga **$9 USD** al mes:

| Concepto | Monto aprox. |
|---|---|
| Paga el fan | $9.00 |
| Se queda el procesador (CCBill, ~10–15 %) | −$1.10 |
| Llega a tu cuenta de VYRA | ≈ $7.90 |
| Le toca a la creadora (si tu comisión es 15 %) | $7.65 |
| **Te queda a ti** | **≈ $0.25** |

⚠️ **Con 15 % casi no ganas**, porque el procesador se lleva una parte. Por eso
te recomiendo **20–30 %** (OnlyFans cobra 20 % y es el estándar). Con 25 %:
la creadora recibe $6.75 y a ti te quedan ≈ $1.15 por fan al mes.
La comisión se cambia por creadora en **Admin → Creadores → Comisión**, antes de
aprobarla. Lo que diga ahí es lo que ella ve en su contrato.

---

## 2. Tus 3 creadoras: cómo darlas de alta (10 min cada una)

Opción A — ellas solas:
1. Mándales el enlace **`https://TU-DIRECCION/creadoras`**.
2. Pulsan **Crear mi cuenta de creadora** y siguen los **5 pasos** (página,
   planes, identidad, cobro, contrato). Funciona bien en el celular.

Opción B — tú las invitas:
1. **Admin → Resumen → Invitar a un creador** → escribes su correo.
2. Les llega un correo para crear su contraseña y entran directo a sus 5 pasos.

Luego tú:
1. **Admin → Creadores** → en su fila pulsa **Identidad: Por revisar**.
2. Revisa: nombre, **edad (debe ser 18+)**, foto de identificación y selfie
   (botones **Ver identificación** / **Ver selfie**), datos de cobro y que tenga planes.
3. Ajusta su **comisión** y pulsa **OK**.
4. **Aprobar identidad** → y luego **Aprobar**. Listo: su página está en línea
   y ella ve su enlace con el botón **Copiar enlace**.

Consejos para que vendan:
- Que suban 3–6 **fotos de muestra** atractivas (sin desnudos: son públicas).
- Un plan mensual de **$5–$15** y uno largo con descuento (ej. 3 meses).
- Que pongan su enlace de VYRA en la **bio** de Instagram/TikTok/X.

---

## 3. Qué tienes que conectar HOY (para que la web esté en línea)

Todo esto es con **tus** cuentas. Pasos detallados con capturas de dónde está
cada cosa: **DEPLOY.md**.

| # | Qué | Dónde | Tiempo |
|---|---|---|---|
| 1 | Pegar el archivo `supabase/schema.sql` | Supabase → SQL Editor → Run | 2 min |
| 2 | Crear el proyecto web y pegar 7 llaves | vercel.com (entras con GitHub) | 10 min |
| 3 | Decirle a Supabase tu dirección web | Supabase → Authentication → URL Configuration | 2 min |
| 4 | Hacerte administrador | Registrarte en tu web + 1 línea en SQL Editor | 2 min |
| 5 | Bot de Telegram (recomendado) | @BotFather en Telegram + 2 llaves en Vercel | 5 min |
| 6 | Unir los cambios (PR) para publicar | GitHub → PR #2 → Merge, luego PR #1 → Merge | 1 min |

Con esto **todo funciona** con la **pasarela de prueba**: los fans "pagan" con
la tarjeta de prueba `4242 4242 4242 4242` y no se cobra dinero real. Sirve
para que tú y tus creadoras prueben todo el recorrido antes de cobrar.

---

## 4. Qué se necesita para cobrar DINERO REAL

Stripe y PayPal **no aceptan contenido para adultos** (te congelan el dinero).
Se usa un procesador especializado. Recomendado: **CCBill**.

Lo que **solo tú** puedes hacer:
1. **Solicitar cuenta** en ccbill.com (Merchant Sign Up). Te piden:
   - Datos tuyos o de tu empresa e **identificación**.
   - **Cuenta bancaria** para recibir el dinero.
   - Tu **web ya publicada** con: Términos, Privacidad, Reembolsos, Política de
     contenido/2257 y aviso +18 (ya están hechos en `/legal/...`; que los revise
     un abogado).
   - Tarda normalmente **1 a 4 semanas** en aprobarse.
2. Cuando te aprueben, en el panel de CCBill copias **5 datos** (número de
   cuenta, subcuenta, ID del formulario de pago, "salt" y una clave tuya) y
   los pegas en Vercel. Cambias `PAYMENT_PROVIDER` a `ccbill`. **No hay que
   tocar código.** Detalle exacto en **DEPLOY.md → Etapa B**.

Mientras esperas la aprobación:
- Puedes lanzar con tus 3 creadoras en **modo prueba** para que armen su página
  y junten fans, y activar cobro real el día que CCBill apruebe.
- Alternativas si CCBill tarda o te rechaza: **Segpay**, **Verotel**, **Epoch**
  (habría que agregar su conector; es parecido al de CCBill).

Recomendado además (no obligatorio para arrancar):
- **Verificación de edad automática** (Veriff o Yoti) para los fans, si vendes en
  países que la exigen.
- Cuenta **Paxum** o similar para pagar a creadoras fuera de tu país.
- Correo propio para los avisos (Supabase → Authentication → SMTP).

---

## 5. Tu día a día como dueño

- **Admin → Resumen**: ventas, tu comisión, lo que debes a creadoras, solicitudes.
- **Admin → Creadores**: aprobar, verificar, suspender, cambiar comisión.
- **Admin → Pagos a creadores**: cada 15 días paga el saldo y pulsa **Registrar**.
- **Admin → Solicitudes**: creadoras que piden edición, producción o gestión
  (tus servicios de Studio y Management); respondes con precio y nota.
- **Admin → Servicios y precios**: cambias tu menú de servicios.
- Reembolsos y contracargos llegan solos desde el procesador y quitan el acceso.

---

## 6. Qué NO hace todavía (para que no te sorprenda)

- No aloja fotos/videos dentro de la web: el contenido exclusivo se entrega por
  **Telegram** (canal privado de cada creadora).
- No paga automáticamente a las creadoras: tú haces la transferencia y la registras.
- No manda correos propios (recibos los manda el procesador).
