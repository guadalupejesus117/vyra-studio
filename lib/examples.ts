import type { ProfileData } from "@/components/CreatorProfile";

// Páginas de EJEMPLO para que las creadoras vean cómo quedaría la suya.
// No son personas reales: se muestran siempre con la etiqueta "Ejemplo",
// sin suscriptores, sin verificación y sin botón de pago.

export type Example = {
  slug: string;
  label: string; // tipo de creadora que representa
  profile: ProfileData;
  plans: { name: string; detail: string; priceUsd: number }[];
};

export const EXAMPLES: Example[] = [
  {
    slug: "fitness",
    label: "Entrenadora fitness",
    profile: {
      displayName: "Tu nombre aquí",
      username: "ejemplo-fitness",
      category: "Fitness",
      bio: "Rutinas semanales, planes de alimentación y retos del mes. Resuelvo dudas en el canal privado cada viernes.",
      avatarUrl: null,
      avatarChar: "F",
      isVerified: false,
      subscribers: 0,
      links: { instagram: "ejemplo", tiktok: "ejemplo" },
      previewUrls: ["/ejemplos/fitness-0.svg", "/ejemplos/fitness-1.svg", "/ejemplos/fitness-2.svg"],
      theme: { template: "noche", accent: "#ff70bc", font: "moderna", cover_url: "/ejemplos/cover-fitness.svg" },
    },
    plans: [
      { name: "Comunidad", detail: "Canal privado y rutina semanal", priceUsd: 5 },
      { name: "Plan completo", detail: "Todo lo anterior + plan de alimentación", priceUsd: 15 },
    ],
  },
  {
    slug: "ilustracion",
    label: "Ilustradora",
    profile: {
      displayName: "Tu nombre aquí",
      username: "ejemplo-arte",
      category: "Arte",
      bio: "Procesos completos, archivos en alta resolución y pinceles propios. Cada mes, una votación para el siguiente dibujo.",
      avatarUrl: null,
      avatarChar: "A",
      isVerified: false,
      subscribers: 0,
      links: { instagram: "ejemplo" },
      previewUrls: ["/ejemplos/arte-0.svg", "/ejemplos/arte-1.svg", "/ejemplos/arte-2.svg"],
      theme: { template: "pastel", accent: "#8a6cff", font: "editorial", cover_url: "/ejemplos/cover-arte.svg" },
    },
    plans: [{ name: "Estudio abierto", detail: "Procesos, archivos y votaciones", priceUsd: 7 }],
  },
  {
    slug: "musica",
    label: "Músico",
    profile: {
      displayName: "Tu nombre aquí",
      username: "ejemplo-musica",
      category: "Música",
      bio: "Demos antes que nadie, stems para remezclar y una sesión en vivo al mes solo para la comunidad.",
      avatarUrl: null,
      avatarChar: "M",
      isVerified: false,
      subscribers: 0,
      links: { x: "ejemplo", tiktok: "ejemplo" },
      previewUrls: ["/ejemplos/musica-0.svg", "/ejemplos/musica-1.svg", "/ejemplos/musica-2.svg"],
      theme: { template: "neon", accent: "#00e5ff", font: "moderna", cover_url: "/ejemplos/cover-musica.svg" },
    },
    plans: [
      { name: "Demos", detail: "Canciones antes del lanzamiento", priceUsd: 4 },
      { name: "Estudio", detail: "Demos + stems + sesión mensual", priceUsd: 12 },
    ],
  },
];

export function getExample(slug: string) {
  return EXAMPLES.find((e) => e.slug === slug) ?? null;
}
