# VYRA STUDIO: manual de operación y respaldo

Este documento explica cómo está armado el sitio, con qué cuentas está
conectado y cómo recuperar todo si pierdes el acceso a algo.

**Aquí NO hay contraseñas ni llaves.** Solo nombres y lugares. Las llaves de
verdad viven cifradas en Vercel y, tu copia personal, en tu gestor de
contraseñas (ver "Dónde guardar las llaves").

Última revisión: 16 de diciembre de 2026.

---

## 1. Cómo funciona, en una frase

El visitante entra a **vyrastudio.vercel.app** (Vercel), los datos viven en
**Supabase** (base de datos + inicio de sesión + fotos), los cobros pasan por
**NOWPayments** (cripto) y el bot **@VyraStudioBot** mete y saca gente de los
canales de Telegram de cada creadora. El código está en **GitHub** y cada
cambio en la rama `main` se publica solo.

```
 Fan / creadora ──> vyrastudio.vercel.app (Vercel, Next.js)
                          │
          ┌───────────────┼──────────────────┬───────────────────┐
          ▼               ▼                  ▼                   ▼
     Supabase        NOWPayments        Telegram Bot API      Stripe / CCBill
  (datos, login,   (cobro en cripto,   (@VyraStudioBot:      (apagados por ahora)
   fotos, KYC)      avisa al servidor)  invita y expulsa)
```

## 2. Cuentas conectadas

Todas deben estar a **tu nombre** y con **verificación en dos pasos (2FA)**.

| Servicio | Para qué | Identificador | Dónde entrar |
|---|---|---|---|
| GitHub | Código fuente | usuario `guadalupejesus117`, repo `vyra-studio` | github.com |
| Vercel | Hospeda el sitio (plan Pro) | equipo `vyra-studio2`, proyecto `vyra-studio` | vercel.com |
| Supabase | Base de datos, login, archivos | proyecto `zzglzrpxzjlzyetkltjg` | supabase.com/dashboard |
| NOWPayments | Cobros en cripto | tu cuenta (tipo negocio) | account.nowpayments.io |
| Telegram | Bot que maneja los canales | `@VyraStudioBot`, dueño: tu Telegram vía @BotFather | Telegram → @BotFather |
| Google (Gmail) | Correo con el que se registraron las cuentas de arriba | tu correo principal | gmail.com |

Tu cuenta de Gmail es la llave maestra: si alguien entra a tu correo puede
recuperar las demás. Protégela primero (2FA con app, no SMS).

Servicios preparados pero **apagados**: Stripe (tarjeta, creadoras generales),
CCBill / Verotel (tarjeta, creadoras +18). Se encienden con variables en Vercel,
sin tocar código.

## 3. Variables de entorno (las llaves)

Todas se guardan en **Vercel → proyecto vyra-studio → Settings → Environment
Variables**. Vercel las guarda cifradas y solo el servidor las ve. Las que
empiezan con `NEXT_PUBLIC_` sí llegan al navegador y por eso **nunca** son
secretas.

| Variable | Secreta | De dónde sale |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | No | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (o `_ANON_KEY`) | No | Supabase → API Keys (publishable) |
| `SUPABASE_SECRET_KEY` | **Sí, la más delicada** | Supabase → API Keys (secret, `sb_secret_…`) |
| `NEXT_PUBLIC_SITE_URL` | No | `https://vyrastudio.vercel.app` (o tu dominio) |
| `CARD_PROVIDER` | No | `off` hoy. `stripe` cuando actives tarjeta |
| `ADULT_CARD_PROVIDER` | No | vacío. `ccbill` o `verotel` para +18 |
| `CRYPTO_PROVIDER` | No | `nowpayments` |
| `NOWPAYMENTS_API_KEY` | **Sí** | NOWPayments → Settings → Payments → API keys |
| `NOWPAYMENTS_IPN_SECRET` | **Sí** | NOWPayments → Settings → Payments → IPN secret |
| `TELEGRAM_BOT_TOKEN` | **Sí** | @BotFather → /mybots → VyraStudioBot → API Token |
| `TELEGRAM_WEBHOOK_SECRET` | **Sí** | Texto largo al azar inventado por ti |
| `CRON_SECRET` | **Sí** | Texto largo al azar (Vercel lo usa para la tarea diaria) |
| `PAYMENT_WEBHOOK_SECRET` | **Sí** | Texto largo al azar (solo pasarela de prueba) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | **Sí** | Stripe (cuando lo actives) |
| `CCBILL_*`, `VEROTEL_*` | **Sí** | Solo si activas +18 con tarjeta |

Para generar un "texto largo al azar": en tu gestor de contraseñas usa
"generar contraseña" de 40+ caracteres.

## 4. Dónde guardar las llaves (tu copia privada)

- **No en GitHub**, ni aunque el repositorio sea privado. Un repo privado se
  puede volver público por error, lo pueden clonar colaboradores o apps
  conectadas, y lo que se sube queda en el historial para siempre.
- **No en chats** (ni Telegram, ni WhatsApp, ni el chat con Claude). Si una
  llave pasó por un chat, cámbiala.
- **Sí en un gestor de contraseñas**: Bitwarden (gratis), 1Password o el de
  Google. Crea una carpeta "VYRA" con una nota por servicio: usuario, contraseña,
  códigos de respaldo de 2FA y las llaves de la tabla de arriba.
- **GitHub Secrets no sirven como respaldo**: se pueden escribir pero no leer
  de vuelta. Solo sirven para que las automatizaciones de GitHub usen una llave.
  Este proyecto no las necesita: la compilación de prueba (CI) no usa llaves.

## 5. Si pierdes acceso: cómo recuperarlo

1. **Correo (Gmail)**: recupéralo primero en accounts.google.com/signin/recovery.
   Sin correo no hay recuperación de lo demás.
2. **GitHub**: "Forgot password" con tu correo. Si perdiste el 2FA, usa los
   códigos de recuperación guardados en tu gestor.
3. **Vercel**: entra con "Continue with GitHub" o con tu correo. El sitio sigue
   funcionando aunque no entres; solo no puedes cambiar llaves.
4. **Supabase**: entra con GitHub o correo. La base de datos sigue viva.
5. **NOWPayments**: "Forgot password" con tu correo. Tu dinero está en la
   billetera de cobro (payout wallet) configurada ahí.
6. **Telegram / bot**: el bot pertenece a tu cuenta de Telegram. Si pierdes el
   teléfono, entra con tu número en otro equipo. Si alguien obtuvo el token:
   @BotFather → /mybots → VyraStudioBot → API Token → **Revoke**, y pega el
   nuevo en Vercel (`TELEGRAM_BOT_TOKEN`), luego en /admin pulsa "Conectar bot de Telegram".

### Si se filtra una llave (qué hacer, en orden)

1. Genera una nueva en el servicio (Supabase, NOWPayments o @BotFather).
2. Pégala en Vercel (Environment Variables) reemplazando la vieja.
3. Vercel → Deployments → último → **Redeploy**.
4. Borra o desactiva la vieja en el servicio.

## 6. Si hay que montar todo desde cero

1. Clona el repo de GitHub.
2. Nuevo proyecto en Supabase → SQL Editor → pega todo `supabase/schema.sql` →
   Run. (Se puede volver a correr sin romper nada.)
3. Vercel → Add New Project → importa el repo → agrega las variables de la
   sección 3 → Deploy.
4. Supabase → Authentication → URL Configuration → Site URL = tu dirección.
5. Regístrate en el sitio y hazte admin en el SQL Editor:
   `update public.profiles set role = 'admin' where email = 'TU-CORREO';`
6. En /admin pulsa "Conectar bot de Telegram" (Telegram).
7. Pasos detallados: `DEPLOY.md`. Guía de uso: `GUIA.md`.

**Respaldo de datos:** el plan gratis de Supabase no guarda copias que puedas
descargar. Para tener la tuya: Supabase → Database → Backups (plan Pro, copias
diarias) o, gratis, `npx supabase db dump` desde una computadora con acceso.

## 7. Seguridad que ya tiene el sitio

- **Permisos en la base (RLS):** cada persona solo ve lo suyo. Un visitante sin
  cuenta no puede leer perfiles, pagos, suscripciones, documentos de identidad
  ni el Telegram privado de las creadoras (revisado en vivo el 16 dic 2026).
- **Telegram privado:** el enlace del canal solo se entrega a quien tiene
  suscripción activa, a la propia creadora o al admin. Las invitaciones del bot
  son de un solo uso y se revocan al vencer.
- **Documentos de identidad (KYC):** carpeta privada `kyc` en Supabase; solo la
  dueña y el admin pueden abrirlos.
- **Pagos:** el navegador no puede activar accesos. Solo el servidor, después
  de comprobar la firma del aviso de NOWPayments (o Stripe/CCBill). Avisos
  repetidos no cobran ni activan doble, y un monto menor al precio no activa.
- **Pasarela de prueba:** apagada en el sitio real aunque falte la variable.
- **Cabeceras de seguridad:** HTTPS forzado, el sitio no se puede incrustar en
  otras páginas, solo carga código propio, y los paneles (/admin, /panel) y
  pagos no aparecen en Google.
- **Freno a abusos:** máximo 8 intentos de pago por usuario cada 10 minutos.
  Supabase ya limita los intentos de inicio de sesión y registro.
- **Errores:** el público ve un mensaje genérico; los detalles quedan en el
  registro de Vercel (Logs).

## 8. Revisión periódica (cada mes)

- [ ] 2FA activo en Gmail, GitHub, Vercel, Supabase y NOWPayments.
- [ ] Supabase → Advisors → Security: sin avisos rojos.
- [ ] Vercel → Logs: sin errores raros de webhooks.
- [ ] NOWPayments: la billetera de cobro sigue siendo la tuya.
- [ ] Quitar el acceso a apps o personas que ya no lo necesiten (GitHub →
      Settings → Applications; Vercel → Members).
