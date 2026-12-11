import { supabase } from "./supabaseClient";

export type Plan = {
  id: string;
  name: string;
  priceUsd: number;
  intervalDays: number;
};

export type Creator = {
  username: string;
  displayName: string;
  bio: string;
  category: string;
  avatarChar: string;
  isVerified: boolean;
  subscribers: number;
  plans: Plan[];
};

// Datos de ejemplo: se muestran mientras no haya Supabase conectado,
// para poder ver y revisar el catálogo desde ya.
export const SAMPLE_CREATORS: Creator[] = [
  { username: "luna", displayName: "Luna Vega", bio: "Contenido exclusivo y detrás de cámaras cada semana.", category: "Lifestyle", avatarChar: "L", isVerified: true, subscribers: 1280, plans: [{ id: "s-luna", name: "Suscripción mensual", priceUsd: 5, intervalDays: 30 }] },
  { username: "aria", displayName: "Aria Sol", bio: "Rutinas, fotos y comunidad privada.", category: "Fitness", avatarChar: "A", isVerified: true, subscribers: 845, plans: [{ id: "s-aria", name: "Suscripción mensual", priceUsd: 5, intervalDays: 30 }] },
  { username: "neo", displayName: "Neo Rodríguez", bio: "Tutoriales y recursos para creadores.", category: "Educación", avatarChar: "N", isVerified: false, subscribers: 410, plans: [{ id: "s-neo", name: "Suscripción mensual", priceUsd: 5, intervalDays: 30 }] },
  { username: "mia", displayName: "Mía Luna", bio: "Arte, ilustración y procesos en vivo.", category: "Arte", avatarChar: "M", isVerified: true, subscribers: 623, plans: [{ id: "s-mia", name: "Suscripción mensual", priceUsd: 5, intervalDays: 30 }] },
  { username: "kai", displayName: "Kai Ortega", bio: "Música, demos y sesiones privadas.", category: "Música", avatarChar: "K", isVerified: false, subscribers: 298, plans: [{ id: "s-kai", name: "Suscripción mensual", priceUsd: 5, intervalDays: 30 }] },
  { username: "vera", displayName: "Vera Ríos", bio: "Moda, estilo y asesorías personalizadas.", category: "Moda", avatarChar: "V", isVerified: true, subscribers: 1510, plans: [{ id: "s-vera", name: "Suscripción mensual", priceUsd: 5, intervalDays: 30 }] },
];

type CreatorRow = {
  username: string;
  display_name: string;
  bio: string | null;
  category: string | null;
  avatar_char: string | null;
  is_verified: boolean;
  subscribers: number;
  plans: { id: string; name: string; price_usd: number; interval_days: number }[] | null;
};

function mapRow(r: CreatorRow): Creator {
  return {
    username: r.username,
    displayName: r.display_name,
    bio: r.bio ?? "",
    category: r.category ?? "",
    avatarChar: r.avatar_char ?? r.display_name.charAt(0).toUpperCase(),
    isVerified: r.is_verified,
    subscribers: r.subscribers,
    plans: (r.plans ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      priceUsd: Number(p.price_usd),
      intervalDays: p.interval_days,
    })),
  };
}

const SELECT = "username, display_name, bio, category, avatar_char, is_verified, subscribers, plans(id, name, price_usd, interval_days)";

export async function getCreators(): Promise<Creator[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("creators")
      .select(SELECT)
      .eq("status", "active")
      .order("subscribers", { ascending: false });
    if (!error && data && data.length) return (data as CreatorRow[]).map(mapRow);
  }
  return SAMPLE_CREATORS;
}

export async function getCreator(username: string): Promise<Creator | null> {
  if (supabase) {
    const { data, error } = await supabase
      .from("creators")
      .select(SELECT)
      .eq("username", username)
      .maybeSingle();
    if (!error && data) return mapRow(data as CreatorRow);
  }
  return SAMPLE_CREATORS.find((c) => c.username === username) ?? null;
}
