import { supabase } from "./supabaseClient";

export type Area = "telegram" | "studio" | "platform" | "management";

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
  telegram: "Telegram",
  studio: "Edición",
  platform: "Página de venta",
  management: "Redes (anterior)",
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
  { id: "s1", area: "telegram", name: "Bot de acceso automático", description: "Conectamos el bot a tu canal o grupo: entra quien paga, sale quien no renueva. Invitaciones de un solo uso.", price_usd: 29, is_active: true, sort: 1 },
  { id: "s2", area: "telegram", name: "Configuración de canal o grupo", description: "Creamos u ordenamos tu canal o grupo privado: permisos, privacidad, reglas y mensaje de bienvenida.", price_usd: 19, is_active: true, sort: 2 },
  { id: "s3", area: "telegram", name: "Administración mensual de Telegram", description: "Publicamos, moderamos, respondemos con tu tono y cuidamos tu lista de miembros.", price_usd: null, is_active: true, sort: 3 },
  { id: "s4", area: "telegram", name: "Bots a la medida", description: "Bienvenidas, recordatorios de renovación, respuestas automáticas y lo que tu canal necesite.", price_usd: null, is_active: true, sort: 4 },
  { id: "s5", area: "studio", name: "Difuminado de rostros", description: "Tapamos o difuminamos caras en tus videos o fotos, la tuya o la de cualquiera que aparezca. Por video.", price_usd: 15, is_active: true, sort: 5 },
  { id: "s6", area: "studio", name: "Recortes y cortes", description: "Quitamos lo que sobra y lo dejamos en el largo que pidas. Por video.", price_usd: 10, is_active: true, sort: 6 },
  { id: "s7", area: "studio", name: "Edición completa", description: "Ritmo, subtítulos, color y audio limpio, en el formato de cada red. Por pieza.", price_usd: 35, is_active: true, sort: 7 },
  { id: "s8", area: "studio", name: "Paquete mensual de edición", description: "Varios videos al mes con precio fijo.", price_usd: null, is_active: true, sort: 8 },
  { id: "s9", area: "platform", name: "Diseño de tu página de venta", description: "Te armamos tu página con tus fotos, redes y precios, lista para compartir.", price_usd: 49, is_active: true, sort: 9 },
];

export async function getServices(): Promise<Service[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("services")
      .select("id, area, name, description, price_usd, is_active, sort")
      .eq("is_active", true)
      .order("sort");
    // Si la base aún no tiene el catálogo nuevo (área "telegram"), se muestra el de respaldo.
    if (!error && data && data.some((s) => s.area === "telegram")) return data as Service[];
  }
  return SAMPLE_SERVICES;
}
