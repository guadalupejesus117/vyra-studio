# VYRA STUDIO

Plataforma/agencia para creadores: catálogo público, perfiles con suscripción
mensual, panel del creador (perfil + solicitudes de Studio/Management) y panel
de administración. Next.js 15 + Tailwind + Supabase (RLS).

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

## Desarrollo local
```bash
cp .env.local.example .env.local   # rellena las llaves de Supabase
npm install
npm run dev
```
Sin llaves funciona en modo demo (creadores de ejemplo, sin login).

Pagos: **simulados**. El cobro real +18 (CCBill/Segpay) requiere aprobación externa.

© 2026 VYRA STUDIO.
