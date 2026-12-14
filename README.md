# VYRA STUDIO

Plataforma/agencia para creadores: catálogo público, perfiles con suscripción
mensual, panel del creador (perfil + solicitudes de Studio/Management) y panel
de administración. Next.js 15 + Tailwind + Supabase (RLS).

- **Empieza aquí (dueño, sin tecnicismos):** [GUIA.md](GUIA.md)
- **Ponerla en línea:** [DEPLOY.md](DEPLOY.md)
- **Base de datos:** `supabase/schema.sql` (pegar entero en el SQL Editor)
- **Plan completo:** [PLAN.md](PLAN.md)

## Rutas
| Ruta | Para qué |
|---|---|
| `/` | Portada |
| `/explorar`, `/creador/[usuario]` | Catálogo y página pública del creador |
| `/servicios` | Servicios de Platform / Studio / Management |
| `/login`, `/restablecer` | Entrar, registrarse, recuperar contraseña |
| `/panel` | Suscripciones, perfil de creador, solicitudes de servicio |
| `/admin` | Panel de VYRA (solo rol admin) |
| `/pago-prueba/[id]`, `/pago/resultado` | Pago (pasarela de prueba) y resultado |
| `/legal/*` | Términos, privacidad, reembolsos, contenido/2257 |
| `/api/checkout`, `/api/payments/webhook/[procesador]` | Inicio de cobro y avisos del procesador |
| `/api/cron/daily` | Renovaciones y vencimientos (Vercel Cron) |

## Desarrollo local
```bash
cp .env.local.example .env.local   # rellena las llaves de Supabase
npm install
npm run dev
```
Sin llaves funciona en modo demo (creadores de ejemplo, sin login).

Cobros: flujo real por servidor (checkout → aviso firmado del procesador → activación).
Cada creadora es General o +18 y eso decide la pasarela:

| Creadora | Tarjeta | Cripto |
|---|---|---|
| General | Stripe (`CARD_PROVIDER=stripe`, con Connect y Adaptive Pricing) | NOWPayments (`CRYPTO_PROVIDER`) |
| +18 | CCBill o Verotel (`ADULT_CARD_PROVIDER`), nunca Stripe | NOWPayments |

`CARD_PROVIDER=sandbox` es la pasarela de prueba (tarjeta 4242…): solo para probar.
Con fans reales usa `stripe` u `off` (solo cripto). Pasos: GUIA.md sección 0.

© 2026 VYRA STUDIO.
