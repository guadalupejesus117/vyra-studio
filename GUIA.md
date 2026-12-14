# Guía de VYRA STUDIO (para el dueño)

Lenguaje sencillo, sin tecnicismos. Si solo lees una cosa, lee la **sección 1**.

---

## 0. Publicar y cobrar HOY, en este orden (≈ 1 hora)

Lo hacen tus cuentas; yo no puedo escribir contraseñas ni llaves.

1. **Supabase** → SQL Editor → pega **todo** `supabase/schema.sql` → Run.
   Es seguro repetirlo; no borra nada de lo que ya tienes.
2. **NOWPayments** (cripto, se activa el mismo día) → nowpayments.io → crea cuenta →
   pon tu billetera USDT donde quieres recibir → *Settings → Payments*:
   copia la **API key** y crea el **IPN secret**. En IPN pon la URL
   `https://TU-DIRECCION/api/payments/webhook/nowpayments`.
3. **Stripe** (tarjeta para creadoras generales) → sección 4 de esta guía.
   Si hoy no te da tiempo, pon `CARD_PROVIDER=off` y cobra solo con cripto.
   **No dejes `sandbox` con creadoras reales**: la tarjeta de prueba 4242… daría
   acceso gratis. `sandbox` es solo para tu prueba inicial.
4. **Vercel** → importa el repo → *Settings → Environment Variables*, pega:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
   `SUPABASE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`, `PAYMENT_WEBHOOK_SECRET`
   (texto largo al azar), `CRON_SECRET` (otro texto al azar),
   `CRYPTO_PROVIDER=nowpayments`, `NOWPAYMENTS_API_KEY`, `NOWPAYMENTS_IPN_SECRET`,
   `CARD_PROVIDER=stripe` + `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET`
   (o `CARD_PROVIDER=off` si aún no tienes Stripe). Deploy.
5. **Supabase** → Authentication → URL Configuration → Site URL = tu dirección
   de Vercel; Redirect URLs = `https://TU-DIRECCION/**`.
6. **Hazte admin**: regístrate en tu web y en SQL Editor corre
   `update public.profiles set role = 'admin' where email = 'TU-CORREO';`
7. **Bot de Telegram**: @BotFather → `/newbot` → copia el token → en Vercel
   `TELEGRAM_BOT_TOKEN` y `TELEGRAM_WEBHOOK_SECRET` → Redeploy → en tu web
   **Admin → Resumen → Conectar bot de Telegram**.
8. **GitHub**: une el PR #2 y luego el PR #1 (botón *Merge*). Vercel publica solo.
9. **Prueba real pequeña**: paga $3–5 con cripto a una creadora tuya de prueba y
   revisa en Admin que aparezca la venta y el acceso.

### Qué se cobra desde hoy
| Creadora | Tarjeta | Cripto |
|---|---|---|
| General | Stripe (cuando pegues sus llaves) | NOWPayments, hoy mismo |
| +18 | CCBill o Verotel, **cuando te aprueben** (semanas) | NOWPayments, hoy mismo |

Las creadoras +18 **nunca** se cobran con Stripe: el sistema lo bloquea aunque
alguien lo intente. Cada creadora elige "General" o "Solo adultos (+18)" al
darse de alta; tú lo ves y lo puedes cambiar en **Admin → Creadores → Tipo**.

### Cómo ve el precio el fan
La creadora pone el precio en dólares (ej. $5). El fan ve **"$5 USD ≈ $100 MXN aprox."**
según su país. Con Stripe paga en su moneda; con tarjeta +18 su banco convierte;
con cripto paga el equivalente en la moneda que elija. El pago con cripto cubre un
periodo y no se renueva solo: al vencer, el fan vuelve a pagar.

---

## 1. Cómo funciona el negocio en 1 minuto

1. **La creadora** se registra en tu web, arma su página (foto, fotos de muestra,
   descripción), elige el **estilo** de su página (corazones, sakura, pastel,
   estrellas…), pone sus **planes y precios**, verifica su identidad y **conecta
   su cuenta de Stripe** (o deja su PayPal/cripto).
2. **Tú** (desde **Admin**) revisas su identidad y la **apruebas**. Su página se
   publica y ella comparte su enlace en sus redes.
3. **El fan** entra a su página, elige un plan y **paga con tarjeta** en la
   página de **Stripe**, en **su propia moneda** (pesos, euros, dólares…).
4. El procesador le avisa a tu web que el pago entró. Tu web **activa la
   suscripción** y le da al fan su **acceso al canal privado de Telegram**.
5. Cada mes el procesador **vuelve a cobrar solo**. Si el fan cancela o su
   tarjeta falla, **pierde el acceso** automáticamente.
6. De cada cobro, **VYRA se queda su comisión** y el resto **le llega sola a la
   creadora** por Stripe. Si ella no puede usar Stripe (su país no está), su parte
   queda como saldo y tú se la mandas por PayPal/cripto y lo registras en
   **Admin → Pagos a creadores**.

### El dinero, con un ejemplo
Un fan paga **$9 USD** al mes:

| Concepto | Monto aprox. |
|---|---|
| Paga el fan | $9.00 |
| Le toca a la creadora (si tu comisión es 20 %) | $7.20 |
| Tu comisión | $1.80 |
| Se queda Stripe (aprox. 4–7 % según país y tarjeta) | −$0.40 a −$0.60 |
| **Te queda a ti** | **≈ $1.20–1.40** |

La comisión de Stripe sale de **tu** parte, por eso no conviene bajar de
**20 %**. Con 15 % te quedarían unos $0.80 por fan. Tarifas exactas de tu país:
stripe.com/mx/pricing (aprox. 3.6 % + $3 MXN + IVA, y un extra por tarjetas
extranjeras y cambio de moneda).
La comisión se cambia por creadora en **Admin → Creadores → Comisión**, antes de
aprobarla. Lo que diga ahí es lo que ella ve en su contrato.

---

## 2. Tus 3 creadoras: cómo darlas de alta (10 min cada una)

Opción A — ellas solas:
1. Mándales el enlace **`https://TU-DIRECCION/creadoras`**.
2. Pulsan **Crear mi cuenta de creadora** y siguen los pasos (página, 🎨 estilo,
   planes, identidad, cobro, contrato). Funciona bien en el celular.
   En **Cómo te pagamos** pulsan **Conectar con Stripe**: Stripe les pide sus
   datos y su cuenta bancaria, y desde ahí cada venta les llega sola.

Opción B — tú las invitas:
1. **Admin → Resumen → Invitar a un creador** → escribes su correo.
2. Les llega un correo para crear su contraseña y entran directo a sus 5 pasos.

Luego tú:
1. **Admin → Creadores** → en su fila pulsa **Identidad: Por revisar**.
2. Revisa: nombre, **edad (mayor de edad)**, foto de identificación y selfie
   (botones **Ver identificación** / **Ver selfie**), datos de cobro y que tenga planes.
3. Ajusta su **comisión** y pulsa **OK**.
4. **Aprobar identidad** → y luego **Aprobar**. Listo: su página está en línea
   y ella ve su enlace con el botón **Copiar enlace**.

Consejos para que vendan:
- Que suban 3–6 **fotos de muestra** atractivas y elijan un estilo que vaya con ellas.
- Nada de contenido sexual explícito: Stripe lo prohíbe y te cerraría la cuenta.
- Plantillas y fondos: **solo imágenes propias o con licencia**. Personajes como
  Hello Kitty, Sanrio, Disney o anime famoso son **marcas registradas**: aunque
  sean un PNG en internet, usarlos para vender puede traer demandas y que Stripe
  te cierre. Las plantillas de VYRA son arte original, libre de ese problema.
- Un plan mensual de **$5–$15** y uno largo con descuento (ej. 3 meses).
- Que pongan su enlace de VYRA en la **bio** de Instagram/TikTok/X.

---

## 3. Qué tienes que conectar HOY (para que la web esté en línea)

Todo esto es con **tus** cuentas. Pasos detallados con capturas de dónde está
cada cosa: **DEPLOY.md**.

| # | Qué | Dónde | Tiempo |
|---|---|---|---|
| 1 | Pegar el archivo `supabase/schema.sql` | Supabase → SQL Editor → Run | 2 min |
| 2 | Crear el proyecto web y pegar las llaves | vercel.com (entras con GitHub) | 10 min |
| 3 | Decirle a Supabase tu dirección web | Supabase → Authentication → URL Configuration | 2 min |
| 4 | Hacerte administrador | Registrarte en tu web + 1 línea en SQL Editor | 2 min |
| 5 | Bot de Telegram (recomendado) | @BotFather en Telegram + 2 llaves en Vercel | 5 min |
| 6 | Unir los cambios (PR) para publicar | GitHub → PR #2 → Merge, luego PR #1 → Merge | 1 min |

Con esto **todo funciona** con la **pasarela de prueba**: los fans "pagan" con
la tarjeta de prueba `4242 4242 4242 4242` y no se cobra dinero real. Para cobrar
de verdad, sigue la sección 4 (Stripe).

---

## 4. Stripe paso a paso (creadoras generales)

VYRA ahora es una **agencia para creadoras** (edición, redes, crecimiento y
suscripciones). Por eso puede usar **Stripe**, que aprueba en horas o 1 día,
acepta tarjetas de casi todo el mundo y cobra en la moneda de cada fan.

Lo que **solo tú** puedes hacer (yo no puedo escribir tus contraseñas ni llaves):

1. **Crear tu cuenta** en **stripe.com** → *Comenzar*. Pon tus datos (o de tu
   empresa), tu **identificación** y tu **cuenta bancaria**. Describe el negocio
   como: *"Agencia de servicios para creadores de contenido: edición de video,
   gestión de redes y membresías a comunidades privadas"*.
2. **Activar "Precios adaptables"** (Adaptive Pricing): Stripe → Configuración →
   Pagos → *Adaptive Pricing* → Activar. Así el fan ve y paga en su moneda.
3. **Activar Connect** (para pagar solas a las creadoras): Stripe → *Connect* →
   *Comenzar* → elige **Express** y **"La plataforma cobra y paga a vendedores"**.
4. **Copiar tu llave secreta**: Desarrolladores → *Claves de API* → **Clave
   secreta** (empieza con `sk_test_` para pruebas, `sk_live_` para real).
5. **Crear el aviso de pagos (webhook)**: Desarrolladores → *Webhooks* →
   *Agregar destino* → URL: `https://TU-DIRECCION/api/payments/webhook/stripe`
   → eventos: `checkout.session.completed`, `invoice.paid`,
   `invoice.payment_failed`, `customer.subscription.updated`,
   `customer.subscription.deleted`, `charge.refunded`, `charge.dispute.created`.
   Copia el **Secreto de firma** (empieza con `whsec_`).
6. En **Vercel → Settings → Environment Variables** pega:
   `CARD_PROVIDER` = `stripe`, `STRIPE_SECRET_KEY` = tu `sk_...`,
   `STRIPE_WEBHOOK_SECRET` = tu `whsec_...`. Pulsa **Redeploy**.

**Primero prueba con las llaves `sk_test_`**: paga con `4242 4242 4242 4242`,
cualquier fecha futura y cualquier CVC. Cuando todo funcione, repite los pasos
4–6 en modo **real** (interruptor "Modo de prueba" apagado).

### ¿A qué creadoras les paga Stripe solo?
Si tu cuenta de Stripe es de **México**, Stripe Connect solo puede depositar a
creadoras **con cuenta en México**. Para creadoras de otros países:
- su parte queda como **saldo** en tu Admin y tú se la mandas por **PayPal,
  transferencia o cripto** (ellas ponen sus datos en "Otra forma de cobro"), o
- más adelante abres una empresa en EE. UU. (LLC) y con eso Stripe paga a
  EE. UU., Canadá, Reino Unido y Europa.

### Tarjeta para creadoras +18 (CCBill o Verotel)
Solicita cuenta en **ccbill.com** o **verotel.com** hoy (tardan días o semanas).
Cuando te aprueben pega en Vercel `ADULT_CARD_PROVIDER=ccbill` y sus 5 datos, o
`ADULT_CARD_PROVIDER=verotel` + `VEROTEL_SHOP_ID` + `VEROTEL_SIGNATURE_KEY`
(postback: `https://TU-DIRECCION/api/payments/webhook/verotel`). Mientras tanto,
las +18 cobran con cripto.

Recomendado además (no obligatorio para arrancar):
- Correo propio para los avisos (Supabase → Authentication → SMTP).

---

## 5. Tu día a día como dueño

- **Admin → Resumen**: ventas, tu comisión, lo que debes a creadoras, solicitudes.
- **Admin → Creadores**: aprobar, verificar, suspender, cambiar comisión.
- **Admin → Pagos a creadores**: las de Stripe cobran solas; a las demás paga su
  saldo cada semana por PayPal/cripto y pulsa **Registrar**.
- **Admin → Portafolio**: sube tus trabajos reales (videos, fotos, antes/después);
  salen en la portada en "Nuestro trabajo", debajo de las demos.
- **Admin → Solicitudes**: creadoras que piden edición, producción o gestión
  (tus servicios de Studio y Management); respondes con precio y nota.
- **Admin → Servicios y precios**: cambias tu menú de servicios.
- Reembolsos y contracargos llegan solos desde el procesador y quitan el acceso.

---

## 6. Qué NO hace todavía (para que no te sorprenda)

- No aloja fotos/videos dentro de la web: el contenido exclusivo se entrega por
  **Telegram** (canal privado de cada creadora).
- Pagos automáticos solo a creadoras que Stripe Connect cubre (ver sección 4); al
  resto tú les haces la transferencia y la registras.
- La portada trae **demos de ejemplo** (arte original). Cámbialas subiendo tus
  trabajos reales en Admin → Portafolio.
- No manda correos propios (recibos los manda el procesador).
