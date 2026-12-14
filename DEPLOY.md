# Poner VYRA STUDIO en línea — paso a paso

Tiempo: ~20 minutos. Necesitas tu cuenta de **Supabase** (ya la tienes) y una
cuenta gratis de **Vercel** (entra con tu GitHub).

---

## 1. Actualizar la base de datos (Supabase)

1. Supabase → tu proyecto → **SQL Editor** → **New query**.
2. Copia **todo** `supabase/schema.sql`, pégalo y pulsa **Run**. Debe decir *Success*.
   (Se puede ejecutar varias veces sin romper nada.)

Esto agrega:
- El **arreglo de seguridad**: nadie puede darse rol de admin a sí mismo, y un
  creador no puede auto-aprobarse, verificarse ni cambiarse la comisión.
- El **canal privado de Telegram** deja de ser público: solo lo ve quien tiene
  suscripción activa (o el dueño, o el admin).
- Tablas de **servicios** (Platform / Studio / Management) y **solicitudes**.
- Permisos de **admin** para ver y gestionar todo.

## 2. Publicar la web (Vercel)

1. Entra a https://vercel.com → **Sign up with GitHub**.
2. **Add New → Project** → elige `vyra-studio` → **Import**.
3. En **Environment Variables** agrega:

   | Nombre | Valor (Supabase → Project Settings → API Keys) |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Project URL (`https://xxxx.supabase.co`) |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | llave **publishable** (`sb_publishable_...`) |
   | `SUPABASE_SECRET_KEY` | llave **secret** (`sb_secret_...`) — solo para invitar creadores |

4. **Deploy**. Al terminar te da una dirección tipo `https://vyra-studio.vercel.app`.

> La rama que publica Vercel es `main`. Hasta que se una el PR, puedes elegir la
> rama del PR en Vercel → Settings → Git → Production Branch.

## 3. Decirle a Supabase cuál es tu dirección

Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://TU-DIRECCION.vercel.app`
- **Redirect URLs**: agrega `https://TU-DIRECCION.vercel.app/**`

Sin esto, los correos de confirmación, invitación y "olvidé mi contraseña"
apuntan a `localhost`.

## 4. Hacerte administrador (una sola vez)

1. En tu web, entra a **/login → Regístrate** con tu correo.
2. Supabase → **SQL Editor** → ejecuta (con tu correo):
   ```sql
   update public.profiles set role = 'admin' where email = 'TU-CORREO';
   ```
3. Vuelve a la web: en el menú aparece **Admin**.

## 5. Prueba rápida (5 minutos)

- [ ] Con otra cuenta (otro correo): **Mi panel → Publicar mi perfil**. Queda "en revisión".
- [ ] Como admin: **Admin → Creadores → Aprobar**. Ahora aparece en **/explorar**.
- [ ] Con una tercera cuenta: entra al creador → **Suscribirse** (pago simulado) → ve el botón de Telegram.
- [ ] El creador pide un servicio en su panel → en **Admin → Solicitudes** pones estado, cotización y nota → el creador lo ve.
- [ ] **Admin → Servicios y precios**: cambia un precio → se ve en **/servicios**.
- [ ] **Admin → Resumen → Invitar a un creador**: le llega un correo para crear contraseña.

---

## Qué funciona ya

- Registro, login, recuperar contraseña, invitación de creadores por correo.
- Creadores: perfil público con foto, precio y canal privado; solicitar servicios
  de Studio/Management y ver la respuesta.
- Compradores: explorar, suscribirse (30 días), ver sus suscripciones y su acceso.
- Admin: aprobar / suspender / verificar creadores, comisión por creador, roles de
  usuarios, solicitudes, servicios y precios, suscripciones, pagos y estadísticas.
- Seguridad por fila (RLS): cada creador solo ve lo suyo; solo el admin ve todo.

## Qué NO está listo (y por qué)

- **Cobro real**: los pagos son **simulados**. Para +18 hace falta un procesador
  como **CCBill o Segpay**; su aprobación tarda **semanas** y pide empresa,
  documentos legales y verificación de edad. Stripe/PayPal no aceptan +18.
  Cuando lo aprueben, la activación de suscripciones pasa a un webhook del
  procesador (ver PLAN.md sección 4).
- **Verificación de edad** (Veriff/Yoti): por ahora solo una casilla de "soy mayor de 18".
- **Telegram automático**: el comprador recibe el enlace del canal; el bot que
  expulsa al vencer es la Fase 5 del plan.
- **Payouts** a creadores y **documentos legales** (Términos, Privacidad, 2257).
