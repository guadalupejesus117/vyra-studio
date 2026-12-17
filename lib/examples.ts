import type { ProfileData } from "@/components/CreatorProfile";
import { face, img } from "@/lib/media";

// Páginas de EJEMPLO para que las creadoras vean cómo quedaría la suya.
// No son personas reales: se muestran siempre con la etiqueta "Ejemplo",
// sin suscriptores, sin verificación y sin botón de pago. Las fotos son de
// Unsplash (licencia libre) y no corresponden a clientes de Enlazo.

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
      bio: "En mi Telegram privado comparto rutinas semanales y retos del mes, y resuelvo dudas cada viernes.",
      avatarUrl: face("fit1"),
      avatarChar: "F",
      isVerified: false,
      subscribers: 0,
      links: { instagram: "ejemplo", tiktok: "ejemplo", telegram: "ejemplo" },
      previewUrls: [img("fit2", 700, 860), img("fit3", 700, 860), img("fit4", 700, 860)],
      theme: { template: "grafito", accent: "#ff70bc", font: "moderna", cover_url: img("fitCover", 1800, 600) },
    },
    plans: [
      { name: "Canal privado", detail: "Acceso a mi Telegram", priceUsd: 5 },
      { name: "Canal + grupo", detail: "Canal y grupo de chat conmigo", priceUsd: 15 },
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
      bio: "En mi canal privado de Telegram enseño mis procesos completos y cada mes votamos el siguiente dibujo.",
      avatarUrl: face("perfil"),
      avatarChar: "A",
      isVerified: false,
      subscribers: 0,
      links: { instagram: "ejemplo" },
      previewUrls: [img("art2", 700, 860), img("art1", 700, 860), img("art3", 700, 860)],
      theme: { template: "marfil", accent: "#b4532a", font: "editorial", cover_url: img("artCover", 1800, 600) },
    },
    plans: [{ name: "Canal privado", detail: "Acceso a mi Telegram", priceUsd: 7 }],
  },
  {
    slug: "musica",
    label: "Músico",
    card: img("music4", 800, 1000),
    profile: {
      displayName: "Tu nombre aquí",
      username: "ejemplo-musica",
      category: "Música",
      bio: "En mi Telegram privado escuchas mis demos antes que nadie y hacemos un directo al mes solo para el grupo.",
      avatarUrl: img("music1", 240, 240),
      avatarChar: "M",
      isVerified: false,
      subscribers: 0,
      links: { x: "ejemplo", tiktok: "ejemplo" },
      previewUrls: [img("music3", 700, 860), img("music1", 700, 860), img("music2", 700, 860)],
      theme: { template: "grafito", accent: "#e0a526", font: "moderna", cover_url: img("musicCover", 1800, 600) },
    },
    plans: [
      { name: "Canal privado", detail: "Acceso a mi Telegram", priceUsd: 4 },
      { name: "Canal + grupo", detail: "Canal y grupo con directos", priceUsd: 12 },
    ],
  },
];

export function getExample(slug: string) {
  return EXAMPLES.find((e) => e.slug === slug) ?? null;
}
