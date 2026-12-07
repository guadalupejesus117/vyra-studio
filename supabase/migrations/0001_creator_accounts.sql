-- VYRA STUDIO — Fase 2
-- Cuentas privadas de creadoras.
-- Ejecutar en Supabase SQL Editor o con `supabase db push`.
-- No incluye secretos ni service_role. Todas las políticas usan auth.uid().

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Perfiles (1 fila = 1 cuenta de creadora)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  first_name text not null default '',
  last_name text not null default '',
  public_name text,
  username text,
  avatar_path text,
  bio text,
  country text,
  preferences jsonb not null default '{}'::jsonb,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_username_format check (
    username is null or username ~ '^[a-z0-9_]{3,30}$'
  ),
  constraint profiles_public_name_length check (
    public_name is null or char_length(trim(public_name)) between 2 and 80
  )
);

create unique index if not exists profiles_username_unique
  on public.profiles (lower(username))
  where username is not null;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 2. Row Level Security
--    Una creadora SOLO puede ver y editar SU propia fila.
--    No hay política de SELECT para anon ni para "todos los autenticados".
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own
  on public.profiles for select to authenticated
  using (auth.uid() = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Sin política de DELETE: las cuentas no se eliminan desde el cliente.

-- ---------------------------------------------------------------------------
-- 3. Trigger: crear perfil automáticamente al registrarse
--    El id del perfil viene de auth.users, nunca del navegador.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, first_name, last_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 4. Operación privilegiada: completar el onboarding
--    SECURITY DEFINER + WHERE id = auth.uid() impide cambiar el id manualmente.
-- ---------------------------------------------------------------------------
create or replace function public.complete_onboarding(
  p_public_name text,
  p_username text,
  p_bio text default null,
  p_country text default null,
  p_preferences jsonb default '{}'::jsonb,
  p_avatar_path text default null
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_row public.profiles;
begin
  if v_user is null then
    raise exception 'Se requiere una sesión válida';
  end if;

  if p_public_name is null or char_length(trim(p_public_name)) < 2 then
    raise exception 'El nombre público debe tener al menos 2 caracteres';
  end if;

  if p_username is null or p_username !~ '^[a-z0-9_]{3,30}$' then
    raise exception 'El nombre de usuario solo admite letras minúsculas, números y guion bajo (3-30)';
  end if;

  if exists (
    select 1 from public.profiles
    where lower(username) = lower(p_username) and id <> v_user
  ) then
    raise exception 'Ese nombre de usuario ya está en uso';
  end if;

  update public.profiles
     set public_name = trim(p_public_name),
         username = lower(p_username),
         bio = nullif(trim(coalesce(p_bio, '')), ''),
         country = nullif(trim(coalesce(p_country, '')), ''),
         preferences = coalesce(p_preferences, '{}'::jsonb),
         avatar_path = p_avatar_path,
         onboarding_completed = true,
         updated_at = now()
   where id = v_user
  returning * into v_row;

  return v_row;
end;
$$;

revoke all on function public.complete_onboarding(text, text, text, text, jsonb, text) from public, anon;
grant execute on function public.complete_onboarding(text, text, text, text, jsonb, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Storage privado de avatares
--    Ruta obligatoria: avatars/<auth.uid()>/<archivo>
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', false)
on conflict (id) do update set public = false;

drop policy if exists avatars_select_own on storage.objects;
create policy avatars_select_own
  on storage.objects for select to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists avatars_insert_own on storage.objects;
create policy avatars_insert_own
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists avatars_update_own on storage.objects;
create policy avatars_update_own
  on storage.objects for update to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  )
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists avatars_delete_own on storage.objects;
create policy avatars_delete_own
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ---------------------------------------------------------------------------
-- Verificación rápida (en SQL Editor, ya autenticada como una creadora):
--   select id, email, onboarding_completed from public.profiles;
-- Debe devolver ÚNICAMENTE la fila de la sesión actual.
--   select * from public.profiles where id = '00000000-0000-0000-0000-000000000000';
-- Debe devolver 0 filas aunque el UUID exista en otra cuenta.
-- ---------------------------------------------------------------------------
