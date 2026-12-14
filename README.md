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

Cobros: flujo real por servidor (checkout → webhook → activación). Pasarela de prueba hoy; CCBill listo para conectar (ver DEPLOY.md, Etapa B).

© 2026 VYRA STUDIO.
