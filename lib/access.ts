import { getSupabase } from "./lazySupabase";

export function telegramHref(ch: string) {
  if (ch.startsWith("http")) return ch;
  return `https://t.me/${ch.replace(/^@/, "")}`;
}

// El canal privado solo lo entrega la base de datos a quien tiene una
// suscripción activa (o al dueño / admin). Nunca viaja en el catálogo público.
export async function fetchCreatorChannel(creatorId: string): Promise<string | null> {
  const supabase = await getSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("creator_channel", { p_creator: creatorId });
  if (error) return null;
  return (data as string | null) ?? null;
}

// Acceso del comprador: primero su invitación personal de un solo uso (bot de
// Telegram); si el creador no conectó el bot, el enlace general del canal.
export async function fetchMyAccess(creatorId: string): Promise<{ link: string; personal: boolean } | null> {
  const supabase = await getSupabase();
  if (!supabase) return null;
  const { data } = await supabase
    .from("access_grants")
    .select("invite_link")
    .eq("creator_id", creatorId)
    .eq("status", "active")
    .not("invite_link", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const inv = (data as { invite_link: string | null } | null)?.invite_link;
  if (inv) return { link: inv, personal: true };
  const ch = await fetchCreatorChannel(creatorId);
  return ch ? { link: telegramHref(ch), personal: false } : null;
}

export async function authHeader(): Promise<Record<string, string>> {
  const supabase = await getSupabase();
  if (!supabase) return {};
  const { data } = await supabase.auth.getSession();
  return data.session ? { Authorization: `Bearer ${data.session.access_token}` } : {};
}
