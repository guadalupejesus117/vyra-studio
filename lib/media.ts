// Fotos y videos reales con licencia libre para uso comercial.
// - Fotos: Unsplash (https://unsplash.com/license). Se sirven desde su CDN, como Unsplash recomienda.
// - Videos: Pexels (https://www.pexels.com/license/). Se sirven desde su CDN.
// No son clientes ni creadoras de Enlazo: se usan solo como ambientación y demostración.
// Cada entrada guarda la página original para poder dar crédito o reemplazarla.

type Photo = { id: string; page: string };

const P = (id: string, page: string): Photo => ({ id, page: `https://unsplash.com/photos/${page}` });

export const PHOTOS = {
  heroOficina: P("photo-1759393852314-59dc00faeed3", "3FTq0q3QZc8"),
  heroTelefono: P("photo-1759393851752-47a6ced4f604", "MyQuDbteFsg"),
  heroGimbal: P("photo-1669255034447-92a04063c6b8", "eDvPupUMdZU"),
  editTimeline: P("photo-1574717024653-61fd2cf4d44d", "yk9VXp4W5-Q"),
  editColor: P("photo-1609619385002-f40f1df9b7eb", "2jTu7H9l6JA"),
  editMonitor: P("photo-1614963326505-843868e1d83a", "u4bvBOOpZB4"),
  fitCover: P("photo-1649888216899-047093431441", "fQNaadxn6i4"),
  fit1: P("photo-1649888317149-05d953c9fef8", "z1uWXbhI1R0"),
  fit2: P("photo-1649888639789-b611bc359d9b", "ZeTmQgm2N3k"),
  fit3: P("photo-1546483875-ad9014c88eba", "3jAN9InapQI"),
  fit4: P("photo-1645810798586-08e892108d67", "h1jFtAgDJbI"),
  artCover: P("photo-1670830977838-d56c4af8e97e", "FS-BO7SAXg4"),
  art1: P("photo-1588876315093-ce09afb34028", "CdmpFw9vrX0"),
  art2: P("photo-1515222410484-613a51c43721", "xIoA-PC53XA"),
  art3: P("photo-1607354602380-bd12bd37bb57", "hvd5CBlKMdQ"),
  art4: P("photo-1768471126011-2e2002832826", "vY56afJh-pU"),
  musicCover: P("photo-1658247298686-36f43d1dd08e", "JVsQMUcELLc"),
  music1: P("photo-1602661162654-75b5fa3b445d", "Q1WrtPqiY4Y"),
  music2: P("photo-1603090429922-0c4cf6f3638f", "3EM97ro313I"),
  music3: P("photo-1627773755683-dfcf2774596a", "WHTq-xyU40o"),
  music4: P("photo-1627773167916-f52e5113f0d3", "EaZdLOxkcpI"),
  socialPlan: P("photo-1432888498266-38ffec3eaf0a", "gcsNOsPEXfs"),
  socialFeed: P("photo-1759215524472-1b0686fdbd87", "7ljc7nkjNcc"),
  socialEquipo: P("photo-1666305132656-097bd699e023", "KMlKaHZ39o0"),
  estudio: P("photo-1611093791822-15086535830b", "1_GpBh396Zk"),
  retrato: P("photo-1654765437547-6b572f52ee1a", "iZzw-GqzTCM"),
  perfil: P("photo-1532074205216-d0e1f4b87368", "2rIs8OH5ng0"),
  camara: P("photo-1542992933-ce75d0187ec1", "6zEfniBMs6c"),
} as const;

export type PhotoKey = keyof typeof PHOTOS;

/** URL de la foto recortada al tamaño pedido (el CDN la entrega ya optimizada). */
export function img(key: PhotoKey, w: number, h?: number, extra = "") {
  const size = h ? `&w=${w}&h=${h}&fit=crop` : `&w=${w}`;
  return `https://images.unsplash.com/${PHOTOS[key].id}?auto=format&q=72${size}${extra}`;
}

/** Recorte cuadrado centrado en la cara, para fotos de perfil. */
export function face(key: PhotoKey, s = 240) {
  return `https://images.unsplash.com/${PHOTOS[key].id}?auto=format&q=75&w=${s}&h=${s}&fit=facearea&facepad=3`;
}

type Clip = { id: number; file: string; page: string };
const V = (id: number, file: string, slug: string): Clip => ({ id, file, page: `https://www.pexels.com/video/${slug}-${id}/` });

export const CLIPS = {
  gimbal: V(8357559, "sd_506_960_25fps", "woman-recording-herself"),
  hablando: V(8993487, "sd_540_960_30fps", "a-woman-vlogging-using-her-mobile-phone-and-ring-light"),
  vestido: V(12433207, "sd_540_960_30fps", "a-young-woman-in-a-black-dress-posing-while-recording-a-video"),
  tripode: V(4962733, "sd_540_960_25fps", "woman-recording-a-video"),
  aro: V(6944164, "sd_540_960_24fps", "a-woman-setting-up-for-her-video-recording"),
  escritorio: V(13929655, "sd_540_960_24fps", "a-young-woman-recording-herself-while-using-a-laptop"),
} as const;

export type ClipKey = keyof typeof CLIPS;

export function clip(key: ClipKey) {
  const c = CLIPS[key];
  return `https://videos.pexels.com/video-files/${c.id}/${c.id}-${c.file}.mp4`;
}
