// Diseño de la página pública de cada creadora.
// Lo principal son sus propias imágenes (portada y fondo). Si no sube ninguna,
// cada ambiente trae su propia ilustración (public/fondos, arte original de Enlazo
// generado con scripts/fondos/generar.mjs) y calcomanías kawaii originales.
// Nada de personajes ni marcas de terceros.

export type ThemeConfig = {
  template?: string;
  accent?: string;
  font?: string;
  cover_url?: string | null;
  bg_url?: string | null;
  overlay?: number; // 0–85: qué tanto se oscurece la imagen de fondo
  blur?: boolean; // desenfocar la imagen de fondo
  stickers?: boolean; // mostrar calcomanías (por defecto: sí)
  my_stickers?: string[]; // calcomanías propias subidas por la creadora (PNG/GIF/WebP), máx. 4
  roam?: boolean; // las calcomanías recorren toda la página (detrás del contenido)
};

export const MAX_MY_STICKERS = 4;

/** Portada o fondo en video (MP4/WebM/MOV en bucle). Los GIF se muestran como imagen. */
export function isVideo(u: string | null | undefined) {
  return !!u && /\.(mp4|webm|mov)(\?|$)/i.test(u);
}

export type Template = {
  key: string;
  name: string;
  light: boolean; // fondo claro -> texto oscuro
  bg: string; // CSS background
  accent: string; // color sugerido
  deco: "none" | "hearts" | "petals" | "clouds" | "stars" | "candy" | "neon" | "bubbles";
  art: string; // ilustración de portada y fondo cuando la creadora no sube imagen
  stickers: string[]; // calcomanías (public/stickers/*.svg) alrededor de la portada
};

const A = (k: string) => `/fondos/${k}.webp`;

export const TEMPLATES: Template[] = [
  { key: "noche", name: "Noche", light: false, bg: "radial-gradient(circle at 20% 0%,#3a2160,#100b1d 60%)", accent: "#ff70bc", deco: "none", art: A("noche"), stickers: ["brillo", "corazon"] },
  { key: "corazones", name: "Corazones", light: true, bg: "linear-gradient(170deg,#ffe3f0,#ffc6df 55%,#ffd9ea)", accent: "#e83e8c", deco: "hearts", art: A("corazones"), stickers: ["corazon", "brillo", "lazo"] },
  { key: "sakura", name: "Sakura", light: true, bg: "linear-gradient(180deg,#fff4f8,#ffe0ec 50%,#f6d6ff)", accent: "#d63384", deco: "petals", art: A("sakura"), stickers: ["flor", "brillo", "flor"] },
  { key: "kawaii", name: "Kawaii", light: true, bg: "linear-gradient(135deg,#efe6ff,#ffe6f3 50%,#e2f3ff)", accent: "#ff5fa2", deco: "stars", art: A("kawaii"), stickers: ["estrella", "corazon", "nube"] },
  { key: "pastel", name: "Arcoíris", light: true, bg: "linear-gradient(180deg,#d9f0ff,#efe4ff 55%,#ffe8f3)", accent: "#8a6cff", deco: "clouds", art: A("pastel"), stickers: ["nube", "estrella", "brillo"] },
  { key: "lazos", name: "Coquette", light: true, bg: "linear-gradient(180deg,#fff8f4,#ffeef3 60%,#fbe2ec)", accent: "#e0588f", deco: "hearts", art: A("lazos"), stickers: ["lazo", "brillo", "corazon"] },
  { key: "dulce", name: "Fresita", light: true, bg: "linear-gradient(160deg,#fff4ea,#ffe0ec)", accent: "#ff5c8a", deco: "candy", art: A("dulce"), stickers: ["lazo", "corazon", "brillo"] },
  { key: "atardecer", name: "Atardecer anime", light: true, bg: "linear-gradient(180deg,#b197fc,#ff9fb7 55%,#ffe3c4)", accent: "#7048e8", deco: "clouds", art: A("atardecer"), stickers: ["nube", "brillo", "estrella"] },
  { key: "estrellas", name: "Noche anime", light: false, bg: "linear-gradient(180deg,#1b1f4b,#2c1d5c 55%,#4b2a6e)", accent: "#f06595", deco: "stars", art: A("estrellas"), stickers: ["estrella", "brillo"] },
  { key: "burbujas", name: "Burbujas", light: true, bg: "linear-gradient(180deg,#e6fff8,#e3f0ff 55%,#f3e6ff)", accent: "#2bb5a0", deco: "bubbles", art: A("burbujas"), stickers: ["brillo", "nube"] },
  { key: "neon", name: "Neón retro", light: false, bg: "linear-gradient(160deg,#07020f,#140726 60%,#0a1530)", accent: "#ff4fd8", deco: "neon", art: A("neon"), stickers: [] },
  { key: "grafito", name: "Grafito", light: false, bg: "linear-gradient(180deg,#17171c,#0c0c0f)", accent: "#f2f2f2", deco: "none", art: A("grafito"), stickers: [] },
  { key: "marfil", name: "Marfil", light: true, bg: "linear-gradient(180deg,#faf7f2,#f1ebe2)", accent: "#1f1a17", deco: "none", art: A("marfil"), stickers: [] },
];

/** Ilustraciones listas para usar como portada o fondo (galería del editor). */
export const ART_GALLERY = TEMPLATES.map((t) => ({ key: t.key, name: t.name, url: t.art }));

export const ACCENTS = ["#ff70bc", "#e83e8c", "#c2185b", "#a879ff", "#6c5ce7", "#00a3e0", "#2bb5a0", "#e0a526", "#ff5c5c", "#1f1a17", "#f2f2f2"];

export const FONTS: { key: string; name: string; css: string }[] = [
  { key: "moderna", name: "Moderna", css: "'Manrope',sans-serif" },
  { key: "editorial", name: "Editorial", css: "'Playfair Display',Georgia,serif" },
  { key: "redonda", name: "Redondeada", css: "'Baloo 2','Manrope',sans-serif" },
  { key: "firma", name: "Firma", css: "'Pacifico','Manrope',cursive" },
];

export const FONT_HREF: Record<string, string> = {
  editorial: "https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&display=swap",
  redonda: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700&display=swap",
  firma: "https://fonts.googleapis.com/css2?family=Pacifico&display=swap",
};

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Solo acepta URLs http(s) sin caracteres que puedan romper el CSS. */
export function safeUrl(u: unknown): string | null {
  if (typeof u !== "string" || u.length > 500) return null;
  // Rutas propias del sitio (/ejemplos/...) o enlaces http(s) sin comillas ni paréntesis.
  if (/^\/(?!\/)[\w\-./]+$/.test(u)) return u;
  if (!/^https?:\/\/[^\s"'()\\<>]+$/.test(u)) return null;
  return u;
}

export function resolveTheme(t: ThemeConfig | null | undefined) {
  // "personalizado" era la versión anterior de "fondo con mi imagen"
  const key = t?.template === "personalizado" ? "noche" : t?.template;
  const tpl = TEMPLATES.find((x) => x.key === key) ?? TEMPLATES[0];
  const accent = t?.accent && HEX.test(t.accent) ? t.accent : tpl.accent;
  const font = FONTS.find((f) => f.key === t?.font) ?? FONTS[0];
  const bgUrl = safeUrl(t?.bg_url);
  const coverUrl = safeUrl(t?.cover_url);
  const overlay = Math.min(85, Math.max(0, Math.round(Number(t?.overlay ?? 45)) || 0));
  const blur = Boolean(t?.blur);
  const mine = (Array.isArray(t?.my_stickers) ? t!.my_stickers : []).map(safeUrl).filter((u): u is string => !!u).slice(0, MAX_MY_STICKERS);
  // Calcomanías: las propias mandan; si no hay, las del ambiente.
  const stickers = t?.stickers === false ? [] : mine.length ? mine : tpl.stickers.map((k) => `/stickers/${k}.svg`);
  const roam = Boolean(t?.roam) && stickers.length > 0;
  // Fondo subido por la creadora: manda. Si no, la ilustración del ambiente.
  return {
    tpl, accent, font, bgUrl, overlay, blur, stickers, mine, roam,
    coverUrl: coverUrl ?? tpl.art,
    customCover: !!coverUrl,
    light: tpl.light && !bgUrl,
  };
}

export function cleanTheme(t: ThemeConfig): ThemeConfig {
  const r = resolveTheme(t);
  return {
    template: r.tpl.key, accent: r.accent, font: r.font.key,
    cover_url: r.customCover ? r.coverUrl : null,
    bg_url: r.bgUrl, overlay: r.overlay, blur: r.blur,
    stickers: t.stickers !== false,
    my_stickers: r.mine,
    roam: Boolean(t.roam),
  };
}
