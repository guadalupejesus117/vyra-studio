import { createClient } from "@supabase/supabase-js";

// Cliente de Supabase para el navegador.
// Rellena las variables en .env.local (ver .env.local.example).
// Mientras no existan, el cliente queda null y la app sigue funcionando
// (la base de datos y el login se conectan en la Fase 2).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
// Supabase usa la llave "publishable" (sb_publishable_...); se acepta también
// la llave legacy "anon" por compatibilidad. Ambas son públicas (navegador).
const key =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase = url && key ? createClient(url, key) : null;

export const isSupabaseReady = Boolean(url && key);
