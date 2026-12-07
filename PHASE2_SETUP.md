# VYRA STUDIO — Fase 2: cuentas privadas de creadoras

Rama de trabajo: `phase-2/creator-auth`. **No se ha hecho merge a `main` ni se ha publicado esta fase.**

## Arquitectura

- **Frontend:** Vite + React + TypeScript + React Router (HashRouter), en `app/`.
- **Backend:** Supabase Auth + PostgreSQL + RLS + Storage privado.
- **Aislamiento:** cada fila de `public.profiles` pertenece a `auth.uid()`. El navegador nunca envía el ID del usuario para identificarse.
- **Landing:** `index.html`, `styles.css`, `script.js` y `assets/` se conservan sin cambios y se sirven en `/vyra-studio/`.
- **App:** se sirve en `/vyra-studio/app/#/...`. Al usar rutas hash no se necesita configurar rewrites en GitHub Pages.

Archivos principales:

| Ruta | Contenido |
|---|---|
| `app/src/lib/supabase.ts` | Cliente público Supabase (anon key, nunca service_role) |
| `app/src/lib/auth.ts` | Registro, login, logout, recuperación, perfil, avatares |
| `app/src/lib/validation.ts` | Validaciones de formularios |
| `app/src/context/AuthContext.tsx` | Sesión, perfil y estado de carga |
| `app/src/components/Guards.tsx` | Protección de rutas privadas |
| `app/src/components/DashboardShell.tsx` | Navegación del panel |
| `app/src/pages/` | Pantallas de auth, onboarding y panel |
| `supabase/migrations/0001_creator_accounts.sql` | Esquema, RLS, trigger y Storage |
| `scripts/build-pages.mjs` | Ensambla landing + app para Pages |

## 1. Configuración de Supabase

1. Crea un proyecto en https://supabase.com/dashboard (o usa uno existente).
2. En **SQL Editor**, pega y ejecuta `supabase/migrations/0001_creator_accounts.sql`.
3. En **Authentication → Providers → Email**, deja Email habilitado y activa **Confirm email**.
4. En **Authentication → URL Configuration**, agrega como redirect URLs:
   - `http://localhost:5173/vyra-studio/app/**`
   - `https://guadalupejesus117.github.io/vyra-studio/app/**`
5. En **Storage**, verifica el bucket `avatars` privado (lo crea la migración).
6. Opcionalmente configura el SMTP propio en *Authentication → Email* para que los correos lleguen a los usuarios reales.

## 2. Variables de entorno

Copia `.env.example` a `.env.local` en la raíz:

```
VITE_SUPABASE_URL=https://TU-PROYECTO.supabase.co
VITE_SUPABASE_ANON_KEY=TU-ANON-KEY-PUBLICA
```

- Usa solo la **anon/public key**.
- **Nunca** pongas `service_role`, contraseñas ni secretos en el frontend, GitHub ni archivos públicos.
- `.env*` está en `.gitignore`.

Si las variables faltan o siguen siendo placeholders, la app muestra una pantalla de configuración y **no simula una sesión**.

## 3. Ejecutar localmente

```bash
npm install
npm run dev
```

Abre `http://localhost:5173/vyra-studio/app/#/register`.

Comandos de verificación:

```bash
npm run typecheck
npm test
npm run build
```

## 4. Políticas RLS implementadas

`public.profiles`:

- `profiles_select_own`: `SELECT` solo si `auth.uid() = id`.
- `profiles_insert_own`: `INSERT` solo si `auth.uid() = id`.
- `profiles_update_own`: `UPDATE` solo si `auth.uid() = id` (tanto `USING` como `WITH CHECK`).
- Sin política de `DELETE` desde el cliente.

Funciones:

- `handle_new_user()` (trigger): crea el perfil con el `id` de `auth.users`, nunca con un valor del navegador.
- `complete_onboarding(...)` (`security definer`): valida usuario, nombre, país y preferencias, y actualiza **solo** `where id = auth.uid()`.

Storage (`avatars`, privado):

- Las cuatro políticas exigen `(storage.foldername(name))[1] = auth.uid()::text`.
- Las rutas son `<user_id>/<archivo>`, así que una creadora no puede ver ni subir avatares de otra.

## 5. Pruebas

Ejecutadas en este entorno con `npm test` (Vitest + jsdom):

- Validaciones de correo, contraseña, confirmación, términos y onboarding.
- Servicio de autenticación con cliente Supabase mockeado: login, errores legibles, registro con metadata y redirect, recuperación, logout, `getProfile()` sin ID del cliente y RPC de onboarding sin campo `id`.
- Protección de rutas: sin sesión redirige a `/login`; perfil incompleto redirige a `/onboarding`.
- Revisión estática del SQL de RLS: políticas presentes, sin acceso anónimo y sin service_role.
- Pantallas de login y registro: validación visible, mostrar/ocultar contraseña y llamadas correctas.

También se ejecuta `npm run typecheck` y `npm run build`.

### Prueba manual con Supabase real (pendiente de credenciales)

1. Registra la cuenta A y confirma su correo.
2. Completa el onboarding y crea la cuenta B con otro correo.
3. Con A, abre `/perfil`; con B, comprueba que no aparecen los datos de A.
4. En SQL Editor, con la sesión de A:
   ```sql
   select id, email from public.profiles;
   ```
   Debe devolver solo la fila de A.
5. Intenta:
   ```sql
   select * from public.profiles where id = 'uuid-de-la-cuenta-B';
   ```
   Debe devolver 0 filas.
6. Cierra sesión y verifica que `/inicio` redirige a `/login`.

**Estado real:** no existe un proyecto Supabase configurado en este entorno, por lo que la autenticación **no ha sido probada contra Supabase**. Las pruebas son de lógica, UI y configuración SQL, no una conexión real.

## 6. Funciones terminadas

Registro, verificación de correo, login con mostrar/ocultar contraseña y "recordar sesión", recuperación, cambio de contraseña, logout, rutas protegidas, onboarding, panel con ocho secciones, perfil, avatares privados y preferencias.

## 7. Funciones pendientes (fases posteriores)

Cobros y suscripciones, Stripe u otros procesadores, bots de Telegram, entrega automática de contenido, marketplace público, acceso para agentes, panel empresarial, automatizaciones comerciales y conexión real de herramientas de las tres divisiones.

## 8. Publicación futura (requiere tu autorización)

Cuando autorices publicar:

1. Modificar `.github/workflows/deploy-pages.yml` para ejecutar `npm ci` y `npm run build`, y subir `dist/` en lugar de `.`.
2. Hacer merge de `phase-2/creator-auth` a `main`.
3. Verificar que `https://guadalupejesus117.github.io/vyra-studio/` siga mostrando la landing y que `/vyra-studio/app/#/login` cargue la app.

No se ha hecho ninguno de estos pasos.
