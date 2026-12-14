import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Cliente con la llave SECRETA. Solo existe en el servidor y salta RLS:
// úsalo únicamente después de validar quién llama (o en webhooks verificados).
let cached: SupabaseClient | null = null;

export function adminClient(): SupabaseClient {
  if (cached) return cached;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !secret) {
    throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL o SUPABASE_SECRET_KEY en el servidor.");
  }
  cached = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });
  return cached;
}

export function publicOrigin(req: Request) {
  return (
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
    req.headers.get("origin") ||
    new URL(req.url).origin
  );
}
