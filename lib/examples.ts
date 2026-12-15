import type { ProfileData } from "@/components/CreatorProfile";
import { face, img } from "@/lib/media";

// Páginas de EJEMPLO para que las creadoras vean cómo quedaría la suya.
// No son personas reales: se muestran siempre con la etiqueta "Ejemplo",
// sin suscriptores, sin verificación y sin botón de pago. Las fotos son de
// Unsplash (licencia libre) y no corresponden a clientes de VYRA.

export type Example = {
  slug: string;
  label: string; // tipo de creadora que representa
  card: string; // imagen de la tarjeta en la portada
  profile: ProfileData;
  plans: { name: string; detail: string; priceUsd: number }[];
};

export const EXAMPLES: Example[] = [
  {
    slug: "fitness",
    label: "Entrenadora fitness",
    card: img("fit1", 800, 1000),
    profile: {
      displayName: "Tu nombre aquí",
      username: "ejemplo-fitness",
      category: "Fitness",
      bio: "Rutinas semanales, planes de alimentación y retos del mes. Resuelvo dudas en el canal privado cada viernes.",
      avatarUrl: face("fit1"),
      avatarChar: "F",
      isVerified: false,
      subscribers: 0,
      links: { instagram: "ejemplo", tiktok: "ejemplo" },
      previewUrls: [img("fit2", 700, 860), img("fit3", 700, 860), img("fit4", 700, 860), img("fit1", 700, 860)],
      theme: { template: "grafito", accent: "#ff70bc", font: "moderna", cover_url: img("fitCover", 1800, 600) },
    },
    plans: [
      { name: "Comunidad", detail: "Canal privado y rutina semanal", priceUsd: 5 },
      { name: "Plan completo", detail: "Todo lo anterior + plan de alimentación", priceUsd: 15 },
    ],
  },
  {
    slug: "ilustracion",
    label: "Ilustradora",
    card: img("art4", 800, 1000),
    profile: {
      displayName: "Tu nombre aquí",
      username: "ejemplo-arte",
      category: "Arte",
      bio: "Procesos completos, archivos en alta resolución y pinceles propios. Cada mes, una votación para el siguiente dibujo.",
      avatarUrl: face("art4"),
      avatarChar: "A",
      isVerified: false,
      subscribers: 0,
      links: { instagram: "ejemplo" },
      previewUrls: [img("art2", 700, 860), img("art1", 700, 860), img("art3", 700, 860), img("art4", 700, 860)],
      theme: { template: "marfil", accent: "#b4532a", font: "editorial", cover_url: img("artCover", 1800, 600) },
    },
    plans: [{ name: "Estudio abierto", detail: "Procesos, archivos y votaciones", priceUsd: 7 }],
  },
  {
    slug: "musica",
    label: "Músico",
    card: img("music4", 800, 1000),
    profile: {
      displayName: "Tu nombre aquí",
      username: "ejemplo-musica",
      category: "Música",
      bio: "Demos antes que nadie, stems para remezclar y una sesión en vivo al mes solo para la comunidad.",
      avatarUrl: face("music4"),
      avatarChar: "M",
      isVerified: false,
      subscribers: 0,
      links: { x: "ejemplo", tiktok: "ejemplo" },
      previewUrls: [img("music3", 700, 860), img("music1", 700, 860), img("music2", 700, 860), img("music4", 700, 860)],
      theme: { template: "grafito", accent: "#e0a526", font: "moderna", cover_url: img("musicCover", 1800, 600) },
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
