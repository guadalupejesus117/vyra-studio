import { supabase } from "./supabaseClient";
import type { ThemeConfig } from "./themes";

export type Plan = {
  id: string;
  name: string;
  description: string | null;
  priceUsd: number;
  intervalDays: number;
};

export type Creator = {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  category: string;
  avatarChar: string;
  isVerified: boolean;
  subscribers: number;
  avatarUrl: string | null;
  previewUrls: string[];
  links: Record<string, string>;
  theme: ThemeConfig | null;
  contentType: "general" | "adult";
  plans: Plan[];
};

// Datos de ejemplo: se muestran mientras no haya Supabase conectado,
// para poder ver y revisar el catálogo desde ya.
export const SAMPLE_CREATORS: Creator[] = [
  { id: "sample-luna", username: "luna", displayName: "Luna Vega", bio: "Mi canal privado de Telegram, con publicaciones cada semana.", category: "Lifestyle", avatarChar: "L", isVerified: true, subscribers: 1280, avatarUrl: null, previewUrls: [], links: {}, theme: { template: "corazones" }, contentType: "general", plans: [{ id: "s-luna", name: "Suscripción mensual", description: null, priceUsd: 5, intervalDays: 30 }] },
  { id: "sample-aria", username: "aria", displayName: "Aria Sol", bio: "Rutinas, fotos y comunidad privada.", category: "Fitness", avatarChar: "A", isVerified: true, subscribers: 845, avatarUrl: null, previewUrls: [], links: {}, theme: { template: "pastel", font: "redonda" }, contentType: "general", plans: [{ id: "s-aria", name: "Suscripción mensual", description: null, priceUsd: 5, intervalDays: 30 }] },
  { id: "sample-neo", username: "neo", displayName: "Neo Rodríguez", bio: "Tutoriales y recursos para creadores.", category: "Educación", avatarChar: "N", isVerified: false, subscribers: 410, avatarUrl: null, previewUrls: [], links: {}, theme: null, contentType: "general", plans: [{ id: "s-neo", name: "Suscripción mensual", description: null, priceUsd: 5, intervalDays: 30 }] },
  { id: "sample-mia", username: "mia", displayName: "Mía Luna", bio: "Arte, ilustración y procesos en vivo.", category: "Arte", avatarChar: "M", isVerified: true, subscribers: 623, avatarUrl: null, previewUrls: [], links: {}, theme: { template: "sakura", font: "firma" }, contentType: "general", plans: [{ id: "s-mia", name: "Suscripción mensual", description: null, priceUsd: 5, intervalDays: 30 }] },
  { id: "sample-kai", username: "kai", displayName: "Kai Ortega", bio: "Música, demos y sesiones privadas.", category: "Música", avatarChar: "K", isVerified: false, subscribers: 298, avatarUrl: null, previewUrls: [], links: {}, theme: null, contentType: "general", plans: [{ id: "s-kai", name: "Suscripción mensual", description: null, priceUsd: 5, intervalDays: 30 }] },
  { id: "sample-vera", username: "vera", displayName: "Vera Ríos", bio: "Moda, estilo y asesorías personalizadas.", category: "Moda", avatarChar: "V", isVerified: true, subscribers: 1510, avatarUrl: null, previewUrls: [], links: {}, theme: null, contentType: "general", plans: [{ id: "s-vera", name: "Suscripción mensual", description: null, priceUsd: 5, intervalDays: 30 }] },
];

type CreatorRow = {
  id: string;
  username: string;
  display_name: string;
  bio: string | null;
  category: string | null;
  avatar_char: string | null;
  is_verified: boolean;
  subscribers: number;
  avatar_url: string | null;
  preview_urls: string[] | null;
  links: Record<string, string> | null;
  theme: ThemeConfig | null;
  content_type: string | null;
  plans: { id: string; name: string; description: string | null; price_usd: number; interval_days: number; sort: number; is_active: boolean }[] | null;
};

function mapRow(r: CreatorRow): Creator {
  return {
    id: r.id,
    username: r.username,
    displayName: r.display_name,
    bio: r.bio ?? "",
    category: r.category ?? "",
    avatarChar: r.avatar_char ?? r.display_name.charAt(0).toUpperCase(),
    isVerified: r.is_verified,
    subscribers: r.subscribers,
    avatarUrl: r.avatar_url ?? null,
    previewUrls: r.preview_urls ?? [],
    links: r.links ?? {},
    theme: r.theme ?? null,
    contentType: r.content_type === "adult" ? "adult" : "general",
    plans: (r.plans ?? [])
      .filter((p) => p.is_active !== false)
      .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
      .map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description ?? null,
      priceUsd: Number(p.price_usd),
      intervalDays: p.interval_days,
    })),
  };
}

const SELECT = "id, username, display_name, bio, category, avatar_char, is_verified, subscribers, avatar_url, preview_urls, links, theme, content_type, plans(id, name, description, price_usd, interval_days, sort, is_active)";

// Los creadores de ejemplo solo se usan SIN Supabase (vista local de diseño).
// Con Supabase conectado nunca se muestran: un fan podría intentar pagarle a
// alguien que no existe. Si la consulta falla, se ve vacío y queda en el log.
export async function getCreators(): Promise<Creator[]> {
  if (!supabase) return SAMPLE_CREATORS;
  const { data, error } = await supabase
    .from("creators")
    .select(SELECT)
    .eq("status", "active")
    .order("subscribers", { ascending: false });
  if (error) console.error("getCreators:", error.message);
  return ((data as CreatorRow[] | null) ?? []).map(mapRow);
}

export async function getCreator(username: string): Promise<Creator | null> {
  if (!supabase) return SAMPLE_CREATORS.find((c) => c.username === username) ?? null;
  const { data, error } = await supabase
    .from("creators")
    .select(SELECT)
    .eq("username", username)
    .eq("status", "active")
    .maybeSingle();
  if (error) console.error("getCreator:", error.message);
  return data ? mapRow(data as CreatorRow) : null;
}
