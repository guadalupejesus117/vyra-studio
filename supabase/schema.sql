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
declare
  nm text;
begin
  -- public_name: 2 a 80 caracteres o vacío (regla de una tabla profiles anterior).
  nm := left(btrim(coalesce(nullif(btrim(new.raw_user_meta_data->>'display_name'), ''),
                            split_part(new.email, '@', 1))), 80);
  if nm is not null and char_length(nm) < 2 then nm := null; end if;
  insert into public.profiles (id, email, public_name)
  values (new.id, new.email, nm)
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
-- Fase 5: seguridad, panel de administración y servicios
-- (Seguro de re-ejecutar. Pega TODO el archivo otra vez en el SQL Editor.)
-- ============================================================

-- Columnas que el código necesita aunque la tabla profiles ya existiera antes.
alter table public.profiles add column if not exists role text not null default 'user';
alter table public.profiles add column if not exists is_adult_verified boolean not null default false;
-- Compatibilidad: una tabla profiles anterior tenía role solo ('creator','admin').
-- El código usa 'user' para fans, así que se reemplaza esa regla (sin tocar datos).
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check
  check (role in ('user','creator','admin')) not valid;
alter table public.profiles alter column role set default 'user';

-- ¿El usuario actual es admin? (security definer: evita recursión con RLS)
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- "Privilegiado" = admin, service_role (servidor) o el SQL Editor (sin JWT).
create or replace function public.is_privileged()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(auth.role(), '') not in ('authenticated', 'anon') or public.is_admin();
$$;

-- ---------- ARREGLO DE SEGURIDAD: nadie se puede poner role='admin' ----------
-- Antes, profiles_self_update permitía cambiar cualquier columna (incluida role).
create or replace function public.protect_profile_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_privileged() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.role := 'user';
    new.is_adult_verified := false;
  else
    new.role := old.role;
    new.is_adult_verified := old.is_adult_verified;
    new.id := old.id;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_profile_columns on public.profiles;
create trigger protect_profile_columns
  before insert or update on public.profiles
  for each row execute function public.protect_profile_columns();

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ---------- Creadores: el dueño NO puede auto-aprobarse ni verificarse ----------
-- Los creadores nuevos quedan "pending" hasta que el admin los apruebe.
alter table public.creators alter column status set default 'pending';

create or replace function public.protect_creator_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_privileged() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.is_verified := false;
    new.subscribers := 0;
    new.commission := 0.15;
  else
    new.status := old.status;
    new.is_verified := old.is_verified;
    new.subscribers := old.subscribers;
    new.commission := old.commission;
    new.profile_id := old.profile_id;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_creator_columns on public.creators;
create trigger protect_creator_columns
  before insert or update on public.creators
  for each row execute function public.protect_creator_columns();

-- El canal privado de Telegram ya NO es público: solo se entrega con
-- creator_channel() a quien tiene suscripción activa, al dueño o al admin.
revoke select on public.creators from anon, authenticated;
grant select (id, profile_id, username, display_name, bio, category, avatar_char,
              is_verified, subscribers, commission, status, created_at, avatar_url)
  on public.creators to anon, authenticated;

create or replace function public.creator_channel(p_creator uuid)
returns text language sql stable security definer set search_path = public as $$
  select c.telegram_channel
  from public.creators c
  where c.id = p_creator
    and (
      c.profile_id = auth.uid()
      or public.is_admin()
      or exists (
        select 1 from public.subscriptions s
        where s.creator_id = c.id and s.user_id = auth.uid()
          and s.status = 'active' and s.ends_at > now()
      )
    );
$$;
grant execute on function public.creator_channel(uuid) to authenticated;

-- ---------- Admin: ve y gestiona todo ----------
drop policy if exists "profiles_admin_all" on public.profiles;
create policy "profiles_admin_all" on public.profiles for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "creators_admin_all" on public.creators;
create policy "creators_admin_all" on public.creators for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "plans_admin_all" on public.plans;
create policy "plans_admin_all" on public.plans for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "subs_admin_all" on public.subscriptions;
create policy "subs_admin_all" on public.subscriptions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "payments_admin_all" on public.payments;
create policy "payments_admin_all" on public.payments for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

grant update, delete on public.profiles, public.creators, public.subscriptions, public.payments to authenticated;

-- ---------- Servicios de la agencia (Platform / Studio / Management) ----------
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  area text not null check (area in ('platform','studio','management','telegram')),
  name text not null,
  description text,
  price_usd numeric,                 -- null = "a cotizar"
  is_active boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
-- Compatibilidad: si `services` ya existía con otra estructura (division/price_label/active),
-- se agregan las columnas nuevas sin borrar nada.
alter table public.services add column if not exists area text not null default 'studio';
alter table public.services add column if not exists price_usd numeric;
alter table public.services add column if not exists is_active boolean not null default true;
alter table public.services add column if not exists sort int not null default 0;
-- 'mes' = precio mensual, 'unico' = pago único, null = sin unidad (precio base)
alter table public.services add column if not exists price_unit text;
alter table public.services drop constraint if exists services_price_unit_check;
alter table public.services add constraint services_price_unit_check
  check (price_unit is null or price_unit in ('mes','unico')) not valid;
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='services' and column_name='division') then
    execute $q$update public.services set area = lower(division) where lower(division) in ('platform','studio','management') and area = 'studio'$q$;
  end if;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='services' and column_name='active') then
    execute $q$update public.services set is_active = coalesce(active, true)$q$;
    -- Se copia UNA sola vez: luego se renombra para que volver a correr este archivo
    -- no reactive servicios que el admin ocultó.
    execute 'alter table public.services rename column active to active_legacy';
  end if;
end $$;
-- Reglas viejas de `services` (division en MAYÚSCULAS, obligatoria) ya no aplican: se quitan.
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='services' and column_name='division') then
    execute 'alter table public.services alter column division drop not null';
  end if;
end $$;
alter table public.services drop constraint if exists services_division_check;
alter table public.services drop constraint if exists services_area_check;
alter table public.services add constraint services_area_check
  check (area in ('platform','studio','management','telegram')) not valid;
create unique index if not exists services_area_name_uniq on public.services(area, name);
alter table public.services enable row level security;
grant select on public.services to anon, authenticated;
grant insert, update, delete on public.services to authenticated;

drop policy if exists "services_public_read" on public.services;
create policy "services_public_read" on public.services for select using (is_active = true);
drop policy if exists "services_admin_all" on public.services;
create policy "services_admin_all" on public.services for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- Solicitudes de servicio de los creadores ----------
create table if not exists public.service_requests (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creators(id) on delete cascade,
  requested_by uuid not null references public.profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  details text,
  status text not null default 'pending'
    check (status in ('pending','in_progress','done','canceled')),
  quoted_price_usd numeric,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Compatibilidad con una tabla `service_requests` anterior (topic/note)
alter table public.service_requests add column if not exists requested_by uuid references public.profiles(id) on delete cascade;
alter table public.service_requests add column if not exists details text;
alter table public.service_requests add column if not exists quoted_price_usd numeric;
alter table public.service_requests add column if not exists admin_note text;
alter table public.service_requests add column if not exists updated_at timestamptz not null default now();
-- Los servicios se venden a CUALQUIER persona con cuenta, no solo a creadoras de VYRA:
-- creator_id es opcional y `contact` guarda cómo localizar al cliente (Telegram, WhatsApp…).
alter table public.service_requests alter column creator_id drop not null;
alter table public.service_requests add column if not exists contact text;
-- La tabla anterior apuntaba creator_id a profiles(id); la app guarda el id de
-- creators. Con la llave vieja, las solicitudes de una creadora fallaban y el
-- admin no podía unir solicitudes con creadoras. Se corrige una sola vez.
do $$ declare r record; begin
  for r in select conname from pg_constraint
    where conrelid = 'public.service_requests'::regclass and contype = 'f'
      and pg_get_constraintdef(oid) like 'FOREIGN KEY (creator_id) REFERENCES profiles%'
  loop
    execute format('alter table public.service_requests drop constraint %I', r.conname);
    update public.service_requests set requested_by = creator_id
      where requested_by is null and creator_id is not null;
    update public.service_requests s set creator_id = c.id
      from public.creators c where c.profile_id = s.creator_id;
    update public.service_requests s set creator_id = null
      where creator_id is not null
        and not exists (select 1 from public.creators c where c.id = s.creator_id);
  end loop;
  if not exists (select 1 from pg_constraint
    where conrelid = 'public.service_requests'::regclass and contype = 'f'
      and pg_get_constraintdef(oid) like 'FOREIGN KEY (creator_id) REFERENCES creators%') then
    alter table public.service_requests add constraint service_requests_creator_id_fkey
      foreign key (creator_id) references public.creators(id) on delete cascade;
  end if;
end $$;
do $$ begin
  update public.service_requests r set requested_by = c.profile_id
    from public.creators c where r.requested_by is null and c.id = r.creator_id;
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='service_requests' and column_name='note') then
    execute $q$update public.service_requests set details = coalesce(details, nullif(concat_ws(' — ', topic, note), ''))$q$;
  end if;
end $$;
-- La tabla anterior usaba otros estados (nueva/en_proceso/cerrada) con una regla del
-- MISMO nombre: primero se quita la regla vieja, luego se traducen los datos.
alter table public.service_requests drop constraint if exists service_requests_status_check;
do $$ begin
  if exists (select 1 from information_schema.columns where table_schema='public' and table_name='service_requests' and column_name='topic') then
    execute 'alter table public.service_requests alter column topic drop not null';
  end if;
end $$;
update public.service_requests set status = case status
    when 'nueva' then 'pending' when 'en_proceso' then 'in_progress' when 'cerrada' then 'done'
    else 'pending' end
  where status is null or status not in ('pending','in_progress','done','canceled');
alter table public.service_requests add constraint service_requests_status_check
  check (status in ('pending','in_progress','done','canceled')) not valid;
alter table public.service_requests alter column status set default 'pending';
alter table public.service_requests enable row level security;
grant select, insert, update on public.service_requests to authenticated;

-- Cada persona ve y crea SOLO sus propias solicitudes; si la liga a un perfil de creador, debe ser el suyo.
drop policy if exists "requests_owner_read" on public.service_requests;
create policy "requests_owner_read" on public.service_requests for select to authenticated
  using (requested_by = auth.uid());
drop policy if exists "requests_owner_insert" on public.service_requests;
create policy "requests_owner_insert" on public.service_requests for insert to authenticated
  with check (
    requested_by = auth.uid()
    and (creator_id is null
         or exists (select 1 from public.creators c where c.id = creator_id and c.profile_id = auth.uid()))
  );
drop policy if exists "requests_admin_all" on public.service_requests;
create policy "requests_admin_all" on public.service_requests for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function public.protect_request_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if public.is_privileged() then
    return new;
  end if;
  new.status := 'pending';
  new.quoted_price_usd := null;
  new.admin_note := null;
  return new;
end;
$$;
drop trigger if exists protect_request_columns on public.service_requests;
create trigger protect_request_columns
  before insert or update on public.service_requests
  for each row execute function public.protect_request_columns();

-- Catálogo (dic 2026): VYRA vende acceso a Telegram + servicios de Telegram y edición.
-- Los servicios viejos de "manejo de redes" y "sesión de fotos" se ocultan (no se borran).
update public.services set is_active = false
  where (area, name) in (('studio','Sesión de fotos / producción'), ('management','Gestión mensual de perfil'),
                         ('management','Estrategia de crecimiento'), ('platform','Configuración de Telegram'),
                         ('studio','Edición de video (por pieza)'), ('platform','Página pública premium'));
insert into public.services (area, name, description, price_usd, sort) values
  ('telegram', 'Bot de acceso automático',          'Conectamos el bot a tu canal o grupo: entra quien paga, sale quien no renueva. Invitaciones de un solo uso.', 29, 1),
  ('telegram', 'Configuración de canal o grupo',    'Creamos u ordenamos tu canal o grupo privado: permisos, privacidad, reglas y mensaje de bienvenida.',          19, 2),
  ('telegram', 'Administración mensual de Telegram','Publicamos, moderamos, respondemos con tu tono y cuidamos tu lista de miembros.',                             null, 3),
  ('telegram', 'Bots a la medida',                  'Bienvenidas, recordatorios de renovación, respuestas automáticas y lo que tu canal necesite.',                 null, 4),
  ('studio',   'Difuminado de rostros',             'Tapamos o difuminamos caras en tus videos o fotos, la tuya o la de cualquiera que aparezca. Por video.',      15, 5),
  ('studio',   'Recortes y cortes',                 'Quitamos lo que sobra y lo dejamos en el largo que pidas. Por video.',                                         10, 6),
  ('studio',   'Edición completa',                  'Ritmo, subtítulos, color y audio limpio, en el formato de cada red. Por pieza.',                               35, 7),
  ('studio',   'Paquete mensual de edición',        'Varios videos al mes con precio fijo.',                                                                        null, 8),
  ('platform', 'Página de venta básica',            'Tu panel y tu página con fotos, todas tus redes y tus enlaces. Sin cobro automático ni bot: ideal para empezar.', 5, 9)
on conflict (area, name) do nothing;

-- Precios del dueño (dic 15): edición por mes; la página básica cuesta $5 al mes.
update public.services set price_unit = 'unico' where area = 'telegram' and name in ('Bot de acceso automático','Configuración de canal o grupo') and price_unit is null;
update public.services set price_usd = 15, price_unit = 'mes', description = 'Tapamos o difuminamos caras en tus videos o fotos, la tuya o la de cualquiera que aparezca. Durante todo el mes.'
  where area = 'studio' and name = 'Difuminado de rostros' and price_unit is null;
update public.services set price_usd = 10, price_unit = 'mes', description = 'Quitamos lo que sobra y dejamos tus videos en el largo que pidas. Durante todo el mes.'
  where area = 'studio' and name = 'Recortes y cortes' and price_unit is null;
update public.services set price_usd = 35, price_unit = 'mes', description = 'Ritmo, subtítulos, color y audio limpio, en el formato de cada red. Durante todo el mes.'
  where area = 'studio' and name = 'Edición completa' and price_unit is null;
update public.services set price_usd = null, description = 'Difuminado de rostros, recortes y edición completa juntos. Escríbenos qué necesitas y te cotizamos.'
  where area = 'studio' and name = 'Paquete mensual de edición' and description = 'Varios videos al mes con precio fijo.';
update public.services set price_unit = 'mes' where area = 'platform' and name = 'Página de venta básica' and price_unit is null;
update public.services set is_active = false where area = 'platform' and name = 'Diseño de tu página de venta';
insert into public.services (area, name, description, price_usd, price_unit, sort) values
  ('platform', 'Acceso total', 'Todo incluido sin pagar por separado: tu página para vender con cobro y bot de Telegram, administración de tu Telegram, bots a la medida, difuminado de rostros, recortes y edición completa.', 100, 'mes', 0)
on conflict (area, name) do nothing;

-- ============================================================
-- HAZTE ADMIN (una sola vez). Cambia el correo por el tuyo y ejecuta
-- SOLO esta línea en el SQL Editor después de registrarte en la web:
--   update public.profiles set role = 'admin' where email = 'TU-CORREO@ejemplo.com';
-- ============================================================

-- ============================================================
-- Fase 6: COBRO REAL por servidor, Telegram, ganancias y payouts
-- A partir de aquí el navegador YA NO puede crear suscripciones ni pagos.
-- Solo el servidor (webhook del procesador con la llave secreta) los escribe.
-- ============================================================

-- 1) Cerrar la auto-activación desde el navegador
drop policy if exists "subs_self_insert" on public.subscriptions;
drop policy if exists "subs_self_update" on public.subscriptions;
drop policy if exists "payments_self_insert" on public.payments;
revoke insert, update, delete on public.subscriptions from anon, authenticated;
revoke insert, update, delete on public.payments from anon, authenticated;
-- (el admin sigue pudiendo corregir a mano)
grant update on public.subscriptions, public.payments to authenticated;

-- 2) Más datos en suscripciones y pagos
alter table public.subscriptions add column if not exists provider text;
alter table public.subscriptions add column if not exists provider_subscription_id text;
alter table public.subscriptions add column if not exists canceled_at timestamptz;
create unique index if not exists subscriptions_provider_sub_uniq
  on public.subscriptions(provider, provider_subscription_id) where provider_subscription_id is not null;

alter table public.payments add column if not exists creator_id uuid references public.creators(id) on delete set null;
alter table public.payments add column if not exists kind text not null default 'initial';
alter table public.payments add column if not exists commission_usd numeric not null default 0;
alter table public.payments add column if not exists creator_net_usd numeric not null default 0;
alter table public.payments add column if not exists raw jsonb;
create unique index if not exists payments_provider_ref_uniq
  on public.payments(provider, provider_ref) where provider_ref is not null;
alter table public.payments drop constraint if exists payments_status_check;
alter table public.payments add constraint payments_status_check
  check (status in ('pending','paid','failed','refunded','chargeback')) not valid;

-- 3) Sesiones de pago (checkout). Las crea el servidor.
create table if not exists public.checkout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  plan_id uuid not null references public.plans(id) on delete cascade,
  amount_usd numeric not null,
  interval_days int not null default 30,
  provider text not null,
  status text not null default 'open' check (status in ('open','paid','failed','expired')),
  provider_ref text,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
alter table public.checkout_sessions enable row level security;
revoke all on public.checkout_sessions from anon, authenticated;
grant select on public.checkout_sessions to authenticated;
drop policy if exists "checkout_self_read" on public.checkout_sessions;
create policy "checkout_self_read" on public.checkout_sessions for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 4) Confirmación de edad (registro legal). Un proveedor como Veriff/Yoti
--    se conecta después; aquí queda la autodeclaración con fecha e IP.
create table if not exists public.age_confirmations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  method text not null default 'self_declared',
  ip text,
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.age_confirmations enable row level security;
revoke all on public.age_confirmations from anon, authenticated;
grant select on public.age_confirmations to authenticated;
drop policy if exists "age_admin_read" on public.age_confirmations;
create policy "age_admin_read" on public.age_confirmations for select to authenticated
  using (public.is_admin());

-- 5) Telegram: chat del creador y accesos individuales
alter table public.creators add column if not exists telegram_chat_id text;
-- El chat id no es público (no está en la lista de columnas legibles).
-- El dueño y el admin lo leen con creator_private().
create or replace function public.creator_private(p_creator uuid)
returns table (telegram_channel text, telegram_chat_id text)
language sql stable security definer set search_path = public as $$
  select c.telegram_channel, c.telegram_chat_id from public.creators c
  where c.id = p_creator and (c.profile_id = auth.uid() or public.is_admin());
$$;
grant execute on function public.creator_private(uuid) to authenticated;

create table if not exists public.access_grants (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid not null references public.subscriptions(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  creator_id uuid not null references public.creators(id) on delete cascade,
  invite_link text,
  telegram_user_id text,
  status text not null default 'active' check (status in ('active','revoked')),
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create index if not exists access_grants_invite_idx on public.access_grants(invite_link);
alter table public.access_grants enable row level security;
revoke all on public.access_grants from anon, authenticated;
grant select on public.access_grants to authenticated;
drop policy if exists "grants_self_read" on public.access_grants;
create policy "grants_self_read" on public.access_grants for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- 6) Pagos a creadores (payouts)
create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.creators(id) on delete cascade,
  amount_usd numeric not null check (amount_usd > 0),
  method text,                       -- paxum / transferencia / cripto ...
  reference text,
  status text not null default 'paid' check (status in ('pending','paid','canceled')),
  created_at timestamptz not null default now()
);
alter table public.payouts enable row level security;
grant select on public.payouts to authenticated;
grant insert, update on public.payouts to authenticated;
drop policy if exists "payouts_owner_read" on public.payouts;
create policy "payouts_owner_read" on public.payouts for select to authenticated
  using (exists (select 1 from public.creators c where c.id = creator_id and c.profile_id = auth.uid()));
drop policy if exists "payouts_admin_all" on public.payouts;
create policy "payouts_admin_all" on public.payouts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 7) Saldos: ventas, comisión, neto, pagado y pendiente por creador
create or replace function public.creator_balances(p_creator uuid default null)
returns table (
  creator_id uuid, display_name text, username text,
  sales_count bigint, gross_usd numeric, commission_usd numeric,
  net_usd numeric, paid_out_usd numeric, balance_usd numeric
)
language sql stable security definer set search_path = public as $$
  select c.id, c.display_name, c.username,
    coalesce(p.cnt, 0),
    coalesce(p.gross, 0), coalesce(p.comm, 0), coalesce(p.net, 0),
    coalesce(o.paid, 0),
    coalesce(p.net, 0) - coalesce(o.paid, 0)
  from public.creators c
  left join (
    select creator_id,
      count(*) filter (where status = 'paid') cnt,
      sum(case when status = 'paid' then amount_usd else 0 end) gross,
      sum(case when status = 'paid' then commission_usd
               when status in ('refunded','chargeback') then 0 else 0 end) comm,
      sum(case when status = 'paid' then creator_net_usd else 0 end) net
    from public.payments group by creator_id
  ) p on p.creator_id = c.id
  left join (
    select creator_id, sum(amount_usd) paid from public.payouts
    where status = 'paid' group by creator_id
  ) o on o.creator_id = c.id
  where (p_creator is null or c.id = p_creator)
    and (public.is_admin() or c.profile_id = auth.uid());
$$;
grant execute on function public.creator_balances(uuid) to authenticated;

-- 8) El comprador puede apagar la renovación automática de SU suscripción
create or replace function public.cancel_auto_renew(p_sub uuid)
returns void language sql security definer set search_path = public as $$
  update public.subscriptions
     set auto_renew = false, canceled_at = now()
   where id = p_sub and user_id = auth.uid();
$$;
grant execute on function public.cancel_auto_renew(uuid) to authenticated;

-- ============================================================
-- Fase 7: alta de creadoras (identidad, contrato, cobro), varios
-- planes, fotos de muestra y redes
-- ============================================================

-- Datos públicos extra de la página
alter table public.creators add column if not exists preview_urls text[] not null default '{}';
alter table public.creators add column if not exists links jsonb not null default '{}';
grant select (preview_urls, links) on public.creators to anon, authenticated;

-- Planes: descripción y orden (cada creadora puede tener varios)
alter table public.plans add column if not exists description text;
alter table public.plans add column if not exists sort int not null default 0;
alter table public.plans drop constraint if exists plans_price_check;
alter table public.plans add constraint plans_price_check check (price_usd >= 3 and price_usd <= 500) not valid;
alter table public.plans drop constraint if exists plans_interval_check;
alter table public.plans add constraint plans_interval_check check (interval_days in (30, 90, 180, 365)) not valid;
-- El dueño también ve sus planes inactivos
drop policy if exists "plans_owner_read" on public.plans;
create policy "plans_owner_read" on public.plans for select to authenticated
  using (exists (select 1 from public.creators c where c.id = creator_id and c.profile_id = auth.uid()));

-- Datos PRIVADOS de la creadora: identidad, contrato y datos de cobro.
-- Solo los ven ella y el admin. Nunca aparecen en el catálogo.
create table if not exists public.creator_private_info (
  creator_id uuid primary key references public.creators(id) on delete cascade,
  legal_name text,
  birthdate date,
  country text,
  id_doc_path text,                 -- foto de identificación (bucket privado kyc)
  selfie_path text,                 -- selfie sosteniendo la identificación
  agreement_accepted_at timestamptz,
  payout_method text,               -- paxum / transferencia / cripto / otro
  payout_details text,
  kyc_status text not null default 'none' check (kyc_status in ('none','submitted','approved','rejected')),
  kyc_note text,
  updated_at timestamptz not null default now()
);
alter table public.creator_private_info enable row level security;
revoke all on public.creator_private_info from anon;
grant select, insert, update on public.creator_private_info to authenticated;
drop policy if exists "cpi_owner_rw" on public.creator_private_info;
create policy "cpi_owner_rw" on public.creator_private_info for all to authenticated
  using (exists (select 1 from public.creators c where c.id = creator_id and c.profile_id = auth.uid()))
  with check (exists (select 1 from public.creators c where c.id = creator_id and c.profile_id = auth.uid()));
drop policy if exists "cpi_admin_all" on public.creator_private_info;
create policy "cpi_admin_all" on public.creator_private_info for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- La creadora solo puede pasar su verificación a "submitted"; aprobar/rechazar es del admin.
create or replace function public.protect_cpi_columns()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if public.is_privileged() then return new; end if;
  if tg_op = 'INSERT' then
    new.kyc_status := case when new.kyc_status = 'submitted' then 'submitted' else 'none' end;
    new.kyc_note := null;
  else
    if new.kyc_status is distinct from old.kyc_status then
      new.kyc_status := case when new.kyc_status = 'submitted' and old.kyc_status <> 'approved'
                             then 'submitted' else old.kyc_status end;
    end if;
    -- Si ya estaba aprobada y cambia sus documentos, vuelve a revisión
    if old.kyc_status = 'approved' and (new.id_doc_path is distinct from old.id_doc_path
        or new.selfie_path is distinct from old.selfie_path
        or new.legal_name is distinct from old.legal_name
        or new.birthdate is distinct from old.birthdate) then
      new.kyc_status := 'submitted';
    end if;
    new.kyc_note := old.kyc_note;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_cpi_columns on public.creator_private_info;
create trigger protect_cpi_columns
  before insert or update on public.creator_private_info
  for each row execute function public.protect_cpi_columns();

-- Bucket PRIVADO para documentos de identidad: la creadora sube a su carpeta {uid}/,
-- solo ella y el admin pueden verlos.
insert into storage.buckets (id, name, public) values ('kyc','kyc', false)
on conflict (id) do update set public = false;
drop policy if exists "kyc_owner_insert" on storage.objects;
create policy "kyc_owner_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'kyc' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "kyc_owner_update" on storage.objects;
create policy "kyc_owner_update" on storage.objects for update to authenticated
  using (bucket_id = 'kyc' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "kyc_owner_read" on storage.objects;
create policy "kyc_owner_read" on storage.objects for select to authenticated
  using (bucket_id = 'kyc' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- Contador de suscriptores reales (suscripciones activas) en cada creadora
create or replace function public.refresh_subscriber_count()
returns trigger language plpgsql security definer set search_path = public as $$
declare cid uuid := coalesce(new.creator_id, old.creator_id);
begin
  update public.creators c
     set subscribers = (select count(*) from public.subscriptions s
                         where s.creator_id = cid and s.status = 'active' and s.ends_at > now())
   where c.id = cid and c.profile_id is not null;
  return null;
end;
$$;
drop trigger if exists refresh_subscriber_count on public.subscriptions;
create trigger refresh_subscriber_count
  after insert or update or delete on public.subscriptions
  for each row execute function public.refresh_subscriber_count();

-- ============================================================
-- Fase 8: Stripe + Stripe Connect y estilo de la página de la creadora
-- ============================================================
alter table public.subscriptions add column if not exists provider_customer_id text;
alter table public.payments add column if not exists payout_auto boolean not null default false;
alter table public.creator_private_info add column if not exists stripe_account_id text;
alter table public.creator_private_info add column if not exists stripe_ready boolean not null default false;

-- La creadora no puede marcarse "lista en Stripe" ni cambiar su cuenta conectada:
-- eso lo escribe solo el servidor tras consultar a Stripe.
create or replace function public.protect_cpi_stripe()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_privileged() then return new; end if;
  if tg_op = 'INSERT' then
    new.stripe_account_id := null; new.stripe_ready := false;
  else
    new.stripe_account_id := old.stripe_account_id; new.stripe_ready := old.stripe_ready;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_cpi_stripe on public.creator_private_info;
create trigger protect_cpi_stripe
  before insert or update on public.creator_private_info
  for each row execute function public.protect_cpi_stripe();

-- Estilo de la página pública (plantilla, color, fuente, fondo propio)
alter table public.creators add column if not exists theme jsonb not null default '{}';
grant select (theme) on public.creators to anon, authenticated;
do $$ begin
  alter table public.creators add constraint creators_theme_size
    check (jsonb_typeof(theme) = 'object' and pg_column_size(theme) < 2000) not valid;
exception when duplicate_object then null; end $$;

-- Saldos: lo que Stripe Connect ya le depositó solo a la creadora cuenta como pagado
create or replace function public.creator_balances(p_creator uuid default null)
returns table (
  creator_id uuid, display_name text, username text,
  sales_count bigint, gross_usd numeric, commission_usd numeric,
  net_usd numeric, paid_out_usd numeric, balance_usd numeric
)
language sql stable security definer set search_path = public as $$
  select c.id, c.display_name, c.username,
    coalesce(p.cnt, 0), coalesce(p.gross, 0), coalesce(p.comm, 0), coalesce(p.net, 0),
    coalesce(o.paid, 0) + coalesce(p.auto, 0),
    coalesce(p.net, 0) - coalesce(o.paid, 0) - coalesce(p.auto, 0)
  from public.creators c
  left join (
    select creator_id,
      count(*) filter (where status = 'paid') cnt,
      sum(case when status = 'paid' then amount_usd else 0 end) gross,
      sum(case when status = 'paid' then commission_usd else 0 end) comm,
      sum(case when status = 'paid' then creator_net_usd else 0 end) net,
      sum(case when status = 'paid' and payout_auto then creator_net_usd else 0 end) auto
    from public.payments group by creator_id
  ) p on p.creator_id = c.id
  left join (
    select creator_id, sum(amount_usd) paid from public.payouts
    where status = 'paid' group by creator_id
  ) o on o.creator_id = c.id
  where (p_creator is null or c.id = p_creator)
    and (public.is_admin() or c.profile_id = auth.uid());
$$;

-- Portafolio de la agencia (lo que se muestra en "Nuestro trabajo"); solo admin lo edita
create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 80),
  kind text not null default 'imagen' check (kind in ('imagen', 'video', 'antes_despues')),
  media_url text not null check (media_url ~ '^https?://'),
  before_url text check (before_url is null or before_url ~ '^https?://'),
  sort int not null default 0,
  is_public boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.portfolio_items enable row level security;
grant select on public.portfolio_items to anon, authenticated;
grant insert, update, delete on public.portfolio_items to authenticated;
drop policy if exists portfolio_public_read on public.portfolio_items;
create policy portfolio_public_read on public.portfolio_items for select using (is_public or public.is_admin());
drop policy if exists portfolio_admin_write on public.portfolio_items;
create policy portfolio_admin_write on public.portfolio_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ============================================================
-- Fase 9: categoría de cada creadora (general / +18) → decide la pasarela
-- general → Stripe · +18 → CCBill o Verotel (nunca Stripe) · cripto para todas
-- ============================================================
alter table public.creators add column if not exists content_type text not null default 'general';
do $$ begin
  alter table public.creators add constraint creators_content_type_chk check (content_type in ('general', 'adult'));
exception when duplicate_object then null; end $$;
grant select (content_type) on public.creators to anon, authenticated;

-- La creadora elige su categoría mientras está en revisión; ya aprobada, solo el admin la cambia.
create or replace function public.protect_creator_content_type()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_privileged() then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status = 'active' then
    new.content_type := old.content_type;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_creator_content_type on public.creators;
create trigger protect_creator_content_type
  before insert or update on public.creators
  for each row execute function public.protect_creator_content_type();

-- ============================================================
-- Creadores de ejemplo: YA NO se crean en la base real.
-- Versiones anteriores de este archivo insertaban 6 creadores ficticios
-- (luna, aria, neo, mia, kai, vera) como ACTIVOS y con planes que se podían
-- pagar. Aquí se ocultan (no se borran): dejan de verse en Explorar y nadie
-- puede comprarles. Solo afecta a los ficticios: no tienen cuenta (profile_id null).
-- La vista local sin Supabase sigue mostrando ejemplos desde el código.
-- ============================================================
update public.creators set status = 'suspended'
where profile_id is null
  and username in ('luna','aria','neo','mia','kai','vera')
  and status <> 'suspended';
update public.plans set is_active = false
where creator_id in (select id from public.creators
                     where profile_id is null and username in ('luna','aria','neo','mia','kai','vera'));

-- ============================================================
-- Fase 10: estadísticas para gráficas (panel de creadora y admin)
-- Todo se calcula con datos reales; sin datos, regresa ceros.
-- Días y meses en hora de Ciudad de México.
-- ============================================================
create or replace function public.creator_stats(p_creator uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  tz constant text := 'America/Mexico_City';
  today date := (now() at time zone tz)::date;
  m0 date := date_trunc('month', today)::date - interval '11 months';
  res jsonb;
begin
  if not (public.is_privileged() or exists (select 1 from public.creators where id = p_creator and profile_id = auth.uid())) then
    raise exception 'sin permiso';
  end if;
  select jsonb_build_object(
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', d::date, 'gross', coalesce(x.gross,0), 'net', coalesce(x.net,0), 'n', coalesce(x.n,0)) order by d), '[]')
              from generate_series(today - 29, today, interval '1 day') d
              left join (select (created_at at time zone tz)::date dd, sum(amount_usd) gross, sum(creator_net_usd) net, count(*) n
                           from public.payments where creator_id = p_creator and status = 'paid' group by 1) x on x.dd = d::date),
    'monthly', (select coalesce(jsonb_agg(jsonb_build_object('m', to_char(m, 'YYYY-MM'), 'gross', coalesce(x.gross,0), 'net', coalesce(x.net,0), 'n', coalesce(x.n,0),
                                                            'new', coalesce(a.n,0), 'lost', coalesce(b.n,0)) order by m), '[]')
              from generate_series(m0, today, interval '1 month') m
              left join (select date_trunc('month', created_at at time zone tz) mm, sum(amount_usd) gross, sum(creator_net_usd) net, count(*) n
                           from public.payments where creator_id = p_creator and status = 'paid' group by 1) x on x.mm = m
              left join (select date_trunc('month', started_at at time zone tz) mm, count(*) n
                           from public.subscriptions where creator_id = p_creator group by 1) a on a.mm = m
              left join (select date_trunc('month', ends_at at time zone tz) mm, count(*) n
                           from public.subscriptions where creator_id = p_creator and status <> 'active' group by 1) b on b.mm = m),
    'active', (select count(*) from public.subscriptions where creator_id = p_creator and status = 'active' and ends_at > now()),
    'by_plan', (select coalesce(jsonb_agg(jsonb_build_object('name', pl.name, 'n', coalesce(x.n,0), 'gross', coalesce(x.gross,0)) order by coalesce(x.gross,0) desc), '[]')
                from public.plans pl
                left join (select s.plan_id, count(*) n, sum(p.amount_usd) gross
                             from public.payments p join public.subscriptions s on s.id = p.subscription_id
                            where p.creator_id = p_creator and p.status = 'paid' group by 1) x on x.plan_id = pl.id
                where pl.creator_id = p_creator)
  ) into res;
  return res;
end;
$$;
grant execute on function public.creator_stats(uuid) to authenticated;

create or replace function public.admin_stats()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  tz constant text := 'America/Mexico_City';
  today date := (now() at time zone tz)::date;
  m0 date := date_trunc('month', today)::date - interval '11 months';
  res jsonb;
begin
  if not public.is_privileged() then
    raise exception 'sin permiso';
  end if;
  select jsonb_build_object(
    'daily', (select coalesce(jsonb_agg(jsonb_build_object('d', d::date, 'gross', coalesce(x.gross,0), 'commission', coalesce(x.comm,0)) order by d), '[]')
              from generate_series(today - 29, today, interval '1 day') d
              left join (select (created_at at time zone tz)::date dd, sum(amount_usd) gross, sum(commission_usd) comm
                           from public.payments where status = 'paid' group by 1) x on x.dd = d::date),
    'monthly', (select coalesce(jsonb_agg(jsonb_build_object('m', to_char(m, 'YYYY-MM'), 'gross', coalesce(x.gross,0), 'commission', coalesce(x.comm,0),
                                                            'creators', (select count(*) from public.creators c where c.status = 'active' and c.profile_id is not null and date_trunc('month', c.created_at at time zone tz) <= m),
                                                            'fans', (select count(distinct s.user_id) from public.subscriptions s where date_trunc('month', s.started_at at time zone tz) <= m)) order by m), '[]')
              from generate_series(m0, today, interval '1 month') m
              left join (select date_trunc('month', created_at at time zone tz) mm, sum(amount_usd) gross, sum(commission_usd) comm
                           from public.payments where status = 'paid' group by 1) x on x.mm = m),
    'totals', (select jsonb_build_object('gross', coalesce(sum(amount_usd),0), 'commission', coalesce(sum(commission_usd),0), 'n', count(*))
                 from public.payments where status = 'paid'),
    'active_subs', (select count(*) from public.subscriptions where status = 'active' and ends_at > now()),
    'creators', (select count(*) from public.creators where status = 'active' and profile_id is not null),
    'fans', (select count(distinct user_id) from public.subscriptions),
    'pending', (select coalesce(jsonb_agg(jsonb_build_object('name', b.display_name, 'username', b.username, 'balance', b.balance_usd) order by b.balance_usd desc), '[]')
                  from public.creator_balances(null) b where b.balance_usd > 0)
  ) into res;
  return res;
end;
$$;
grant execute on function public.admin_stats() to authenticated;

-- Que la API vea las funciones nuevas de inmediato
notify pgrst, 'reload schema';

-- ============================================================
-- Bot de Telegram: vincular el canal con un código (dic 2026)
-- La creadora ya no escribe el ID del canal a mano: genera un código en su
-- panel, lo publica en su canal y el bot (que ya es admin) guarda el ID.
-- Así nadie puede apuntar su página al canal de otra persona.
create table if not exists public.telegram_link_codes (
  creator_id uuid primary key references public.creators(id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);
alter table public.telegram_link_codes enable row level security;
revoke all on public.telegram_link_codes from anon, authenticated;

create or replace function public.protect_creator_telegram()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_privileged() then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.telegram_chat_id := null;
  else
    new.telegram_chat_id := old.telegram_chat_id;
  end if;
  return new;
end;
$$;
drop trigger if exists protect_creator_telegram on public.creators;
create trigger protect_creator_telegram
  before insert or update on public.creators
  for each row execute function public.protect_creator_telegram();

-- ============================================================
-- Acceso del servidor (service_role). Los proyectos nuevos de Supabase ya no
-- dan permisos automáticos a las tablas; sin esto el servidor de Vyra no puede
-- leer perfiles ni registrar pagos (el panel admin respondía "Solo un
-- administrador..." aunque la cuenta sí era admin).
grant usage on schema public to service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
alter default privileges in schema public grant execute on functions to service_role;
