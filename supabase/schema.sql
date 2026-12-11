-- ============================================================
-- VYRA STUDIO — Esquema de base de datos (Supabase / PostgreSQL)
-- Pega este archivo en: Supabase > SQL Editor > New query > Run.
-- Seguro de re-ejecutar (usa IF NOT EXISTS / ON CONFLICT).
-- Nota: en producción, guarda el dinero como entero (centavos).
--       Aquí usamos numeric en USD para simplificar la demo.
-- ============================================================

-- ---------- Perfiles (1 por usuario de auth) ----------
-- Nota: en este proyecto la tabla `profiles` ya existía (trabajo previo) con
-- columnas email/public_name/username, etc. `if not exists` la respeta. El
-- disparador de abajo inserta solo id+email+public_name para ser compatible.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  public_name text,
  username text unique,
  role text not null default 'user' check (role in ('user','creator','admin')),
  is_adult_verified boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Creadores ----------
create table if not exists public.creators (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  username text unique not null,
  display_name text not null,
  bio text,
  category text,
  avatar_char text,                 -- inicial para avatar placeholder
  is_verified boolean not null default false,
  subscribers int not null default 0,
  telegram_channel text,            -- canal/grupo privado del creador
  commission numeric not null default 0.15,   -- comisión de VYRA (15%)
  status text not null default 'active' check (status in ('pending','active','suspended')),
  created_at timestamptz not null default now()
);

-- ---------- Planes de suscripción ----------
create table if not exists public.plans (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creators(id) on delete cascade,
  name text not null,
  price_usd numeric not null,
  interval_days int not null default 30,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- Suscripciones ----------
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  plan_id uuid not null references public.plans(id) on delete cascade,
  status text not null default 'active' check (status in ('active','expired','canceled')),
  started_at timestamptz not null default now(),
  ends_at timestamptz not null,
  auto_renew boolean not null default true
);

-- ---------- Pagos ----------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid references public.subscriptions(id) on delete set null,
  user_id uuid references public.profiles(id) on delete set null,
  amount_usd numeric not null,
  currency text not null default 'USD',
  provider text,                    -- ccbill / segpay / ...
  provider_ref text,                -- id de transacción del procesador
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded')),
  created_at timestamptz not null default now()
);

-- ============================================================
-- Seguridad por fila (RLS)
-- ============================================================
alter table public.profiles      enable row level security;
alter table public.creators      enable row level security;
alter table public.plans         enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments      enable row level security;

-- Permisos de tabla para los roles de la API (anon / authenticated).
-- RLS sigue limitando las FILAS; estos GRANT dan el acceso base a la tabla.
grant usage on schema public to anon, authenticated;
grant select on public.creators, public.plans to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.subscriptions, public.payments to authenticated;

-- Creadores y planes: lectura pública (el catálogo es visible para todos)
drop policy if exists "creators_public_read" on public.creators;
create policy "creators_public_read" on public.creators
  for select using (status = 'active');

drop policy if exists "plans_public_read" on public.plans;
create policy "plans_public_read" on public.plans
  for select using (is_active = true);

-- Perfiles: cada quien ve y edita el suyo
drop policy if exists "profiles_self_read" on public.profiles;
create policy "profiles_self_read" on public.profiles
  for select using (auth.uid() = id);
drop policy if exists "profiles_self_upsert" on public.profiles;
create policy "profiles_self_upsert" on public.profiles
  for insert with check (auth.uid() = id);
drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id);

-- Suscripciones: cada usuario ve solo las suyas
drop policy if exists "subs_self_read" on public.subscriptions;
create policy "subs_self_read" on public.subscriptions
  for select using (auth.uid() = user_id);

-- Pagos: cada usuario ve solo los suyos
drop policy if exists "payments_self_read" on public.payments;
create policy "payments_self_read" on public.payments
  for select using (auth.uid() = user_id);

-- Suscripciones: cada usuario crea y actualiza (renueva/cancela) las suyas.
-- Nota (Fase 7): con pagos reales, la ACTIVACIÓN debe pasar a un webhook del
-- procesador usando service_role; esto de aquí sirve para el pago simulado.
drop policy if exists "subs_self_insert" on public.subscriptions;
create policy "subs_self_insert" on public.subscriptions
  for insert with check (auth.uid() = user_id);
drop policy if exists "subs_self_update" on public.subscriptions;
create policy "subs_self_update" on public.subscriptions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Pagos: cada usuario registra los suyos
drop policy if exists "payments_self_insert" on public.payments;
create policy "payments_self_insert" on public.payments
  for insert with check (auth.uid() = user_id);

grant insert, update on public.subscriptions to authenticated;
grant insert on public.payments to authenticated;

-- Una suscripción por (usuario, creador): renovar = actualizar esa fila
create unique index if not exists subscriptions_user_creator_uniq
  on public.subscriptions(user_id, creator_id);

-- Crea el perfil automáticamente al registrarse un usuario
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, public_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email,'@',1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Fase 4: perfil de creador editable + foto (Storage)
-- ============================================================
alter table public.creators add column if not exists avatar_url text;

-- El dueño (profile_id = su usuario) crea/edita/ve su propio creador
drop policy if exists "creators_owner_insert" on public.creators;
create policy "creators_owner_insert" on public.creators for insert to authenticated
  with check (profile_id = auth.uid());
drop policy if exists "creators_owner_update" on public.creators;
create policy "creators_owner_update" on public.creators for update to authenticated
  using (profile_id = auth.uid()) with check (profile_id = auth.uid());
drop policy if exists "creators_owner_read" on public.creators;
create policy "creators_owner_read" on public.creators for select to authenticated
  using (profile_id = auth.uid());

-- El dueño gestiona el/los plan(es) de su creador
drop policy if exists "plans_owner_insert" on public.plans;
create policy "plans_owner_insert" on public.plans for insert to authenticated
  with check (exists (select 1 from public.creators c where c.id = creator_id and c.profile_id = auth.uid()));
drop policy if exists "plans_owner_update" on public.plans;
create policy "plans_owner_update" on public.plans for update to authenticated
  using (exists (select 1 from public.creators c where c.id = creator_id and c.profile_id = auth.uid()))
  with check (exists (select 1 from public.creators c where c.id = creator_id and c.profile_id = auth.uid()));

grant insert, update on public.creators to authenticated;
grant insert, update, delete on public.plans to authenticated;

-- Un creador por usuario (los de ejemplo tienen profile_id null)
create unique index if not exists creators_profile_uniq
  on public.creators(profile_id) where profile_id is not null;

-- Storage: bucket público de avatares; cada quien escribe en su carpeta {uid}/
insert into storage.buckets (id, name, public) values ('avatars','avatars', true)
on conflict (id) do update set public = true;
drop policy if exists "avatars_public_read" on storage.objects;
create policy "avatars_public_read" on storage.objects for select using (bucket_id = 'avatars');
drop policy if exists "avatars_owner_insert" on storage.objects;
create policy "avatars_owner_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars_owner_update" on storage.objects;
create policy "avatars_owner_update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "avatars_owner_delete" on storage.objects;
create policy "avatars_owner_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

-- ============================================================
-- Datos de ejemplo (catálogo visible desde el primer día)
-- ============================================================
insert into public.creators (username, display_name, bio, category, avatar_char, is_verified, subscribers)
values
  ('luna',  'Luna Vega',      'Contenido exclusivo y detrás de cámaras cada semana.', 'Lifestyle', 'L', true,  1280),
  ('aria',  'Aria Sol',       'Rutinas, fotos y comunidad privada.',                  'Fitness',   'A', true,  845),
  ('neo',   'Neo Rodríguez',  'Tutoriales y recursos para creadores.',                'Educación', 'N', false, 410),
  ('mia',   'Mía Luna',       'Arte, ilustración y procesos en vivo.',                'Arte',      'M', true,  623),
  ('kai',   'Kai Ortega',     'Música, demos y sesiones privadas.',                   'Música',    'K', false, 298),
  ('vera',  'Vera Ríos',      'Moda, estilo y asesorías personalizadas.',             'Moda',      'V', true,  1510)
on conflict (username) do nothing;

-- Un plan mensual por creador de ejemplo
insert into public.plans (creator_id, name, price_usd, interval_days)
select c.id, 'Suscripción mensual', 5, 30
from public.creators c
where not exists (select 1 from public.plans p where p.creator_id = c.id);
