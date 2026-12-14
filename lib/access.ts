import { supabase } from "./supabaseClient";

export function telegramHref(ch: string) {
  if (ch.startsWith("http")) return ch;
  return `https://t.me/${ch.replace(/^@/, "")}`;
}

// El canal privado solo lo entrega la base de datos a quien tiene una
// suscripción activa (o al dueño / admin). Nunca viaja en el catálogo público.
export async function fetchCreatorChannel(creatorId: string): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("creator_channel", { p_creator: creatorId });
  if (error) return null;
  return (data as string | null) ?? null;
}
