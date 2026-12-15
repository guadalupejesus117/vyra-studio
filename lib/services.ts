import { supabase } from "./supabaseClient";

export type Area = "telegram" | "studio" | "platform" | "management";

export type Service = {
  id: string;
  area: Area;
  name: string;
  description: string | null;
  price_usd: number | null;
  price_unit?: "mes" | "unico" | null;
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

export function priceLabel(p: number | null, unit?: string | null) {
  if (p === null || p === undefined) return "A cotizar";
  return `$${Number(p)} USD${unit === "mes" ? " al mes" : ""}`;
}

export function unitLabel(unit?: string | null) {
  return unit === "mes" ? "por mes" : unit === "unico" ? "pago único" : "precio base";
}

export const ALL_ACCESS_NAME = "Acceso total";

export const SAMPLE_SERVICES: Service[] = [
  { id: "s0", area: "platform", name: "Acceso total", description: "Todo incluido sin pagar por separado: tu página para vender con cobro y bot de Telegram, administración de tu Telegram, bots a la medida, difuminado de rostros, recortes y edición completa.", price_usd: 100, price_unit: "mes", is_active: true, sort: 0 },
  { id: "s1", area: "telegram", name: "Bot de acceso automático", description: "Conectamos el bot a tu canal o grupo: entra quien paga, sale quien no renueva. Invitaciones de un solo uso.", price_usd: 29, price_unit: "unico", is_active: true, sort: 1 },
  { id: "s2", area: "telegram", name: "Configuración de canal o grupo", description: "Creamos u ordenamos tu canal o grupo privado: permisos, privacidad, reglas y mensaje de bienvenida.", price_usd: 19, price_unit: "unico", is_active: true, sort: 2 },
  { id: "s3", area: "telegram", name: "Administración mensual de Telegram", description: "Publicamos, moderamos, respondemos con tu tono y cuidamos tu lista de miembros.", price_usd: null, is_active: true, sort: 3 },
  { id: "s4", area: "telegram", name: "Bots a la medida", description: "Bienvenidas, recordatorios de renovación, respuestas automáticas y lo que tu canal necesite.", price_usd: null, is_active: true, sort: 4 },
  { id: "s5", area: "studio", name: "Difuminado de rostros", description: "Tapamos o difuminamos caras en tus videos o fotos, la tuya o la de cualquiera que aparezca. Durante todo el mes.", price_usd: 15, price_unit: "mes", is_active: true, sort: 5 },
  { id: "s6", area: "studio", name: "Recortes y cortes", description: "Quitamos lo que sobra y dejamos tus videos en el largo que pidas. Durante todo el mes.", price_usd: 10, price_unit: "mes", is_active: true, sort: 6 },
  { id: "s7", area: "studio", name: "Edición completa", description: "Ritmo, subtítulos, color y audio limpio, en el formato de cada red. Durante todo el mes.", price_usd: 35, price_unit: "mes", is_active: true, sort: 7 },
  { id: "s8", area: "studio", name: "Paquete mensual de edición", description: "Difuminado de rostros, recortes y edición completa juntos. Escríbenos qué necesitas y te cotizamos.", price_usd: null, is_active: true, sort: 8 },
  { id: "s9", area: "platform", name: "Página de venta básica", description: "Tu panel y tu página con fotos, todas tus redes y tus enlaces. Sin cobro automático ni bot: ideal para empezar.", price_usd: 5, price_unit: "mes", is_active: true, sort: 9 },
];

export async function getServices(): Promise<Service[]> {
  if (supabase) {
    const { data, error } = await supabase
      .from("services")
      .select("id, area, name, description, price_usd, price_unit, is_active, sort")
      .eq("is_active", true)
      .order("sort");
    // Si la base aún no tiene el catálogo nuevo (área "telegram"), se muestra el de respaldo.
    if (!error && data && data.some((s) => s.area === "telegram")) return data as Service[];
  }
  return SAMPLE_SERVICES;
}
