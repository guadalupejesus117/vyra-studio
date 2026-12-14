// Estilos para la página pública de cada creadora.
// Todo el arte es original (CSS/SVG hecho para VYRA): sin personajes ni marcas de terceros.
// Si una creadora quiere usar una imagen propia, la sube como fondo ("personalizado").

export type ThemeConfig = {
  template?: string;
  accent?: string;
  font?: string;
  bg_url?: string | null;
};

export type Template = {
  key: string;
  name: string;
  emoji: string;
  light: boolean; // fondo claro -> texto oscuro
  bg: string; // CSS background
  accent: string; // color sugerido
  deco: "none" | "hearts" | "petals" | "clouds" | "stars" | "candy" | "neon" | "bubbles";
};

export const TEMPLATES: Template[] = [
  { key: "noche", name: "Noche VYRA", emoji: "🌙", light: false, bg: "radial-gradient(circle at 20% 0%,#3a2160,#100b1d 60%)", accent: "#ff70bc", deco: "none" },
  { key: "corazones", name: "Corazones", emoji: "💗", light: true, bg: "linear-gradient(170deg,#ffe3f0,#ffc6df 55%,#ffd9ea)", accent: "#e83e8c", deco: "hearts" },
  { key: "sakura", name: "Sakura", emoji: "🌸", light: true, bg: "linear-gradient(180deg,#fff4f8,#ffe0ec 50%,#f6d6ff)", accent: "#d63384", deco: "petals" },
  { key: "pastel", name: "Nubes pastel", emoji: "☁️", light: true, bg: "linear-gradient(180deg,#d9f0ff,#efe4ff 55%,#ffe8f3)", accent: "#8a6cff", deco: "clouds" },
  { key: "estrellas", name: "Estrellitas", emoji: "⭐", light: false, bg: "linear-gradient(180deg,#1b1f4b,#2c1d5c 55%,#4b2a6e)", accent: "#ffd36e", deco: "stars" },
  { key: "dulce", name: "Dulce", emoji: "🍬", light: true, bg: "linear-gradient(160deg,#fff1d6,#ffd6e8 50%,#d6f5ff)", accent: "#ff5c8a", deco: "candy" },
  { key: "neon", name: "Neón", emoji: "💜", light: false, bg: "linear-gradient(160deg,#07020f,#140726 60%,#0a1530)", accent: "#00e5ff", deco: "neon" },
  { key: "burbujas", name: "Burbujas", emoji: "🫧", light: true, bg: "linear-gradient(180deg,#e6fff8,#e3f0ff 55%,#f3e6ff)", accent: "#2bb5a0", deco: "bubbles" },
  { key: "personalizado", name: "Mi foto de fondo", emoji: "🖼️", light: false, bg: "#100b1d", accent: "#ff70bc", deco: "none" },
];

export const ACCENTS = ["#ff70bc", "#e83e8c", "#a879ff", "#8a6cff", "#00b3ff", "#2bb5a0", "#ffb020", "#ff5c5c"];

export const FONTS: { key: string; name: string; css: string }[] = [
  { key: "moderna", name: "Moderna", css: "'Manrope',sans-serif" },
  { key: "redonda", name: "Redondita", css: "'Baloo 2','Manrope',sans-serif" },
  { key: "firma", name: "Firma", css: "'Pacifico','Manrope',cursive" },
];

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Solo acepta URLs http(s) sin caracteres que puedan romper el CSS. */
export function safeBgUrl(u: unknown): string | null {
  if (typeof u !== "string" || u.length > 500) return null;
  if (!/^https?:\/\/[^\s"'()\\<>]+$/.test(u)) return null;
  return u;
}

export function resolveTheme(t: ThemeConfig | null | undefined) {
  const tpl = TEMPLATES.find((x) => x.key === t?.template) ?? TEMPLATES[0];
  const accent = t?.accent && HEX.test(t.accent) ? t.accent : tpl.accent;
  const font = FONTS.find((f) => f.key === t?.font) ?? FONTS[0];
  const bgUrl = tpl.key === "personalizado" ? safeBgUrl(t?.bg_url) : null;
  return { tpl, accent, font, bgUrl };
}

export function cleanTheme(t: ThemeConfig): ThemeConfig {
  const r = resolveTheme(t);
  return { template: r.tpl.key, accent: r.accent, font: r.font.key, bg_url: r.bgUrl };
}
