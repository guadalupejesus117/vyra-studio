# Conectar Supabase (Fase 2) — ~5 minutos

El catálogo, perfiles, registro y login ya están programados. Mientras no
conectes Supabase, la app funciona en **modo demo** (creadores de ejemplo y
login desactivado). Para activarlo con datos reales:

## 1. Crear el proyecto
1. Entra a https://supabase.com y crea una cuenta (es tu cuenta personal).
2. **New project** → nombre `vyra-studio`, elige una contraseña de base de
   datos y una región cercana (ej. *East US* o *South America*).
3. Espera ~2 minutos a que se cree.

## 2. Crear las tablas
1. En el proyecto: menú lateral **SQL Editor** → **New query**.
2. Abre el archivo `supabase/schema.sql` de este repo, copia **todo** su
   contenido, pégalo y pulsa **Run**.
3. Debe decir *Success*. Esto crea las tablas, la seguridad (RLS) y unos
   creadores de ejemplo.

## 3. Copiar las llaves
1. Menú **Project Settings** (engranaje) → **API**.
2. Copia:
   - **Project URL**
   - **anon public** key (la pública, NO la `service_role`).

## 4. Pegar las llaves en el proyecto
1. En la carpeta del proyecto, copia `.env.local.example` como **`.env.local`**.
2. Rellena:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=la-llave-anon-public
   ```
3. Guarda. (`.env.local` NO se sube a GitHub, está en `.gitignore`.)

## 5. Reiniciar
Detén el servidor (`Ctrl+C`) y vuelve a `npm run dev`.
Ahora `/explorar` muestra los creadores de la base de datos y el registro/login
en `/login` funciona de verdad.

## Notas
- Para confirmar correos automáticamente en pruebas: en Supabase →
  **Authentication → Providers → Email**, puedes desactivar "Confirm email"
  mientras desarrollas.
- La llave **anon** es pública y segura para el navegador; la `service_role`
  es secreta y nunca se pone en el frontend.
- Los pagos reales (+18) y Telegram son las Fases 4–5, no dependen de este paso.
