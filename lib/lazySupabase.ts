import type { SupabaseClient } from "@supabase/supabase-js";

// Carga el cliente de Supabase (~70 KB) solo cuando hace falta, después de que
// la página ya se pintó. Así las páginas públicas (perfil de creadora, legales,
// explorar) no lo descargan antes de mostrarse.
let pending: Promise<SupabaseClient | null> | null = null;

export function getSupabase(): Promise<SupabaseClient | null> {
  pending ??= import("./supabaseClient").then((m) => m.supabase);
  return pending;
}
