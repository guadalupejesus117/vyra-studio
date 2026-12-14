import { supabase } from "./supabaseClient";

export type Area = "platform" | "studio" | "management";

export type Service = {
  id: string;
  area: Area;
  name: string;
  description: string | null;
  price_usd: number | null;
  is_active: boolean;
  sort: number;
};

export const AREA_LABEL: Record<Area, string> = {
  platform: "Platform",
  studio: "Studio",
  management: "Management",
};

export const REQUEST_STATUS_LABEL: Record<string, string> = {
  pending: "Recibida",
  in_progress: "En proceso",
  done: "Completada",
  canceled: "Cancelada",
};

export function priceLabel(p: number | null) {
  return p === null || p === undefined ? "A cotizar" : `$${Number(p)} USD`;
}

export const SAMPLE_SERVICES: Service[] = [
  { id: "s1", area: "platform", name: "Página pública premium", description: "Diseño personalizado de tu página de creador.", price_usd: 49, is_active: true, sort: 1 },
  { id: "s2", area: "platform", name: "Configuración de Telegram", description: "Creamos y conectamos tu canal privado de suscriptores.", price_usd: 29, is_active: true, sort: 2 },
  { id: "s3", area: "studio", name: "Edición de video (por pieza)", description: "Edición profesional de reels, clips o videos largos.", price_usd: 35, is_active: true, sort: 3 },
  { id: "s4", area: "studio", name: "Sesión de fotos / producción", description: "Planeación y producción de contenido.", price_usd: null, is_active: true, sort: 4 },
  { id: "s5", area: "management", name: "Gestión mensual de perfil", description: "Publicación, respuestas y estrategia cada mes.", price_usd: null, is_active: true, sort: 5 },
  { id: "s6", area: "management", name: "Estrategia de crecimiento", description: "Plan de contenido y promoción a 30 días.", price_usd: 99, is_active: true, sort: 6 },
];

export async function getServices(): Promise<Service[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("services")
      .select("id, area, name, description, price_usd, is_active, sort")
      .eq("is_active", true)
      .order("sort");
    if (!error && data && data.length) return data as Service[];
  }
  return SAMPLE_SERVICES;
}
