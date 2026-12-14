# VYRA STUDIO — Plan completo del proyecto

> Documento vivo. Última actualización: 2026-12-10.
> Objetivo: plataforma/agencia que administra perfiles de creadores y vende
> suscripciones mensuales, con pagos reales en moneda local de cualquier país
> y entrega de acceso (p. ej. canales de Telegram) que caduca y se renueva cada mes.

---

## 1. Visión del producto

VYRA es un **marketplace de suscripciones** + **agencia** que:

1. Da a cada creador un **perfil** con sus enlaces, contenido y planes de suscripción.
2. Permite que **cualquier persona del mundo** compre una suscripción **en su propia moneda**.
3. Al pagar, el comprador recibe **acceso** al contenido/canal privado del creador
   (por ejemplo, un enlace o invitación de **Telegram**).
4. El acceso es **mensual**: al cumplirse el plazo, **se revoca automáticamente**
   y el usuario debe **renovar** para seguir entrando.
5. VYRA (la agencia) **administra los perfiles**, cobra una **comisión** y hace
   **pagos (payouts)** a los creadores.

Incluye contenido **+18**, lo que impone requisitos legales y de pagos específicos
(ver secciones 4 y 8).

---

## 2. Estado actual (qué ya está hecho y qué está bien)

**Repositorio:** `guadalupejesus117/vyra-studio` (público, HTML).

| Elemento | Estado | Nota |
|---|---|---|
| Landing page (portada) | ✅ Hecha | `index.html` + `styles.css` + `script.js`. Diseño premium morado/rosa. **Bien.** |
| Identidad visual | ✅ Buena | Tipografías, gradientes, animaciones ambientales. Se conserva. |
| Menú móvil | ✅ Funciona | `script.js` solo hace el toggle del menú. |
| Autopublicación | ✅ Configurada | Workflow `deploy-pages.yml` publica en GitHub Pages al subir a `main`. |
| Registro / login real | ❌ No existe | Los botones "Iniciar sesión" solo son enlaces internos. |
| Perfiles de creadores | ❌ No existe | Solo texto en la portada. |
| Base de datos / backend | ❌ No existe | Sitio 100% estático. |
| Pagos | ❌ No existe | Nada conectado. |
| Suscripciones / caducidad | ❌ No existe | — |
| Entrega por Telegram | ❌ No existe | — |

**Resumen honesto:** está lista la **fachada** (≈5 % del producto). Todo lo comercial
está por construir. Lo que existe está bien hecho y se reutiliza.

---

## 3. Arquitectura y stack (qué se va a usar)

Elegido para avanzar rápido sin rehacer después.

| Capa | Herramienta | Para qué |
|---|---|---|
| App web (frontend + rutas) | **Next.js + TypeScript** | Portada, perfiles, paneles, checkout y API en un solo proyecto |
| Estilos | **Tailwind CSS** | Mantener la estética premium y ser responsive |
| Backend + Base de datos | **Supabase** (PostgreSQL) | Datos, almacenamiento y reglas de seguridad por fila (RLS) |
| Autenticación | **Supabase Auth** | Registro/login de usuarios y creadores |
| Pagos (+18) | **CCBill** o **Segpay** | Cobros recurrentes, multi-moneda, "Merchant of Record" |
| Verificación de edad | **Veriff** / **Yoti** | Obligatorio por ley para +18 |
| Pagos a creadores (payouts) | **Paxum** / wire / cripto | Envío internacional con KYC |
| Entrega de acceso | **Telegram Bot API** | Dar y quitar el acceso al canal según la suscripción |
| Correos | **Resend** | Confirmaciones, recibos, avisos de renovación |
| Tipo de cambio | API de FX (p. ej. exchangerate.host) | Mostrar precios en moneda local |
| Hosting | **Vercel** (app) + Supabase (datos) | Despliegue sencillo; la landing puede seguir en GitHub Pages |

> **Nota:** la **portada actual en HTML** se migra a Next.js conservando el diseño.
> Mientras tanto, se le siguen agregando mejoras visuales (ver sección 10).

---

## 4. Con qué se conecta para que los pagos FUNCIONEN de verdad

Este es el punto que decide si el negocio es viable.

### 4.1. Por qué NO Stripe/PayPal
Stripe y PayPal **prohíben el contenido para adultos** en sus términos. Si se usan,
tarde o temprano **congelan la cuenta y el dinero**. No son opción para +18.

### 4.2. Procesadores aptos (recomendados)
- **CCBill** — el más usado en la industria +18. Soporta **suscripciones recurrentes**,
  **multi-moneda**, y actúa como **Merchant of Record** (ellos manejan impuestos/IVA,
  contracargos y cumplimiento). Tiene **webhooks** para avisarnos de cada pago/renovación.
- **Segpay** — alternativa sólida con características similares.
- Otros: **Verotel**, **Vendo**, **Epoch**.

### 4.3. Cómo se conecta (flujo técnico)
1. El usuario elige un plan → VYRA crea un **checkout** del procesador.
2. El usuario paga **en su moneda** (el procesador convierte y cobra).
3. El procesador manda un **webhook** a nuestro backend: "pago aprobado".
4. El backend **activa la suscripción** (fecha de inicio + fin a 30 días) y
   dispara la **entrega del acceso** (Telegram).
5. Cada mes el procesador **re-cobra**; si falla o se cancela, manda otro webhook
   y el backend **revoca el acceso**.

### 4.4. Multi-moneda
El procesador cobra en la moneda local del comprador. Para **mostrar** el precio
en su moneda antes de pagar, usamos una **API de tipo de cambio** solo visual;
el cobro real lo hace el procesador.

### 4.5. Pagos a los creadores (payouts)
- Se acumula el saldo del creador (precio − comisión VYRA).
- Pago mensual vía **Paxum**, transferencia o cripto.
- Requiere **KYC** del creador (identidad + datos fiscales) por leyes antilavado.

---

## 5. Funcionalidades — lo que debe llevar

### Para el comprador
- Explorar/buscar creadores.
- Ver perfil del creador (bio, enlaces, planes).
- Registro/login.
- Verificación de edad (+18).
- Checkout y pago en su moneda.
- "Mi cuenta": suscripciones activas, fecha de renovación, acceso a los canales.
- Cancelar renovación.

### Para el creador
- Alta de perfil y verificación de identidad (KYC).
- Crear planes de suscripción y precios.
- Conectar su canal/grupo de Telegram.
- Panel de ingresos, suscriptores y pagos recibidos.

### Para VYRA (agencia / administrador)
- Aprobar/rechazar creadores.
- Ver todas las suscripciones y movimientos.
- Configurar comisión.
- Gestionar payouts.
- Moderación y cumplimiento (reportes, bloqueos).

### Automático (sistema)
- Activar acceso al pagar.
- Revocar acceso al vencer o cancelar.
- Avisos de renovación por correo.
- Registro de consentimiento y edad (cumplimiento legal).

---

## 6. Modelo de datos (tablas principales)

- **users** — datos de cuenta, rol (comprador/creador/admin), edad verificada.
- **creators** — perfil, estado KYC, canal de Telegram, comisión.
- **plans** — plan de suscripción (creador, precio, duración, moneda base).
- **subscriptions** — usuario, plan, estado, fecha_inicio, fecha_fin, auto_renovar.
- **payments** — monto, moneda, procesador, id_transacción, estado.
- **payouts** — creador, monto, método, estado, fecha.
- **access_grants** — suscripción, canal, invite/estado (activo/revocado).
- **age_verifications** — usuario, proveedor, resultado, fecha (registro legal).

---

## 7. Flujos clave

### Compra de suscripción
`Elegir plan → verificar edad → pagar (moneda local) → webhook "aprobado"
→ crear suscripción (30 días) → generar invitación de Telegram → enviar acceso`

### Caducidad mensual
`Diario: buscar suscripciones vencidas → revocar acceso de Telegram
→ marcar inactiva → avisar al usuario para renovar`

### Entrega / revocación en Telegram
- Al activar: el **bot** crea una **invitación de un solo uso** al canal privado.
- Al vencer: el **bot expulsa** al usuario o **revoca** la invitación.

### Pago al creador
`Fin de mes → calcular saldo (ventas − comisión) → crear payout → enviar vía Paxum/wire`

---

## 8. Requisitos externos y legales (lo que se tramita fuera del código)

Estos marcan el **calendario real**, no la programación.

- [ ] **Cuenta en procesador +18** (CCBill/Segpay) — aprobación: **semanas**.
- [ ] **Proveedor de verificación de edad** (Veriff/Yoti).
- [ ] **Método de payouts** (Paxum u otro) + **KYC** de creadores.
- [ ] **Entidad/negocio** para contratar la pasarela.
- [ ] **Documentos legales**: Términos y Condiciones, Aviso de Privacidad,
      Política de Contenido, **cumplimiento 2257 / registro de consentimiento**,
      Política de Reembolsos, DMCA.
- [ ] Revisión de **leyes de verificación de edad** por país/estado de los compradores.

> Recomendación: usar procesadores que sean **Merchant of Record** reduce mucho la
> carga de impuestos y cumplimiento, porque ellos son el vendedor legal ante el banco.

---

## 9. Plan por fases y tiempos

| Fase | Entregable | Tiempo de código (conmigo) |
|---|---|---|
| **0. Portada+** ✅ hecho | Mejoras visuales: teléfono 3D, demo del producto | 2–4 días |
| **1. Base técnica** | Proyecto Next.js + Tailwind + Supabase; migrar la portada | 3–5 días |
| **2. Cuentas y perfiles** | Registro/login, perfil de creador, explorar creadores | 1–2 semanas |
| **3. Suscripciones (lógica)** | Planes, estado, caducidad 30 días, panel "Mi cuenta" | 1–2 semanas |
| **4. Pagos reales** | Integración CCBill/Segpay, webhooks, multi-moneda | 2–4 semanas * |
| **5. Telegram** | Bot que da/quita acceso según la suscripción | ~1 semana |
| **6. Agencia y payouts** | Panel admin, comisión, pagos a creadores (KYC) | 2–3 semanas * |
| **7. Verificación de edad + legal** | Integrar vendor + publicar documentos legales | En paralelo * |

`*` Depende de trámites externos (sección 8), que pueden tardar **semanas** aparte.

**Estimación de MVP vendible: ~2 a 4 meses**, la mayor parte esperando aprobaciones
de pagos, edad y legal — no la programación, que avanza en semanas.

---

## 10. Mejora visual (Fase 0) — ✅ terminada

- **Teléfono 3D giratorio** en la portada (hero), potente y responsive
  (celular / tablet / escritorio).
- Dentro de la pantalla, una **simulación** del producto: explorar creador →
  pagar $5 (en moneda local) → "Acceso activado" → recibir enlace de Telegram.
- Todo **dibujado/animado** (sin instalar Telegram ni emuladores).

---

## 11. Costos aproximados (orientativos)

- **Dominio**: ~$10–15 USD/año.
- **Vercel**: gratis para empezar; plan Pro ~$20 USD/mes al crecer.
- **Supabase**: gratis para empezar; ~$25 USD/mes al crecer.
- **Procesador +18**: sin mensualidad típica, pero **comisión alta** (~10–15 % por venta).
- **Verificación de edad**: por verificación (centavos a ~$1 c/u) o plan mensual.
- **Correos (Resend)**: gratis al inicio.

---

## 12. Riesgos principales

1. **Rechazo del procesador de pagos** si falta el marco legal/negocio → bloquea cobrar.
2. **Incumplimiento +18** (edad/2257) → cierre de cuentas y riesgo legal.
3. **Contracargos** altos en el rubro adulto → usar Merchant of Record ayuda.
4. **Payouts internacionales** → KYC y límites por país.

---

## 13. Próximos pasos inmediatos

1. ✅ Definir stack y plan (este documento).
2. ✅ Fase 0: teléfono 3D + demo en la portada (y Fases 1–9 de la app, fusionadas en main el 14-dic-2026).
   Lo pendiente ahora es de cuentas del dueño: ver GUIA.md sección 0.
3. ⏭ Decidir y abrir cuenta del **procesador de pagos +18** (lo más lento, empezar ya).
4. ⏭ Fase 1: crear el proyecto Next.js + Supabase y migrar la portada.

---

© 2026 VYRA STUDIO.
