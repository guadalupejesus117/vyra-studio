import { createClient } from "@supabase/supabase-js";

// Cliente de Supabase para el navegador.
// Rellena las variables en .env.local (ver .env.local.example).
// Mientras no existan, el cliente queda null y la app sigue funcionando
// (la base de datos y el login se conectan en la Fase 2).
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const supabase =
  url && anonKey ? createClient(url, anonKey) : null;

export const isSupabaseReady = Boolean(url && anonKey);
