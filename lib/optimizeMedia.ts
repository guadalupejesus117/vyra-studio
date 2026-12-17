// Prepara en el navegador las imágenes y videos que sube la creadora, antes de
// mandarlos a Supabase, para que su página cargue rápido aunque suba archivos pesados.
// - Fotos fijas (JPG/PNG/WebP): se reducen al tamaño útil y se guardan como WebP.
// - Animaciones (GIF, WebP o PNG animado): se suben tal cual (recomprimirlas en el
//   navegador rompería la animación); por eso tienen su propio límite de peso.
// - Videos (MP4, WebM, MOV de iPhone): se revisan peso y duración.

export type Prepared = { file: File } | { error: string };

export const LIMITS = {
  imageMB: 15, // foto original (se comprime después)
  animatedMB: 8, // GIF / WebP / PNG animado
  videoMB: 25,
  videoSeconds: 60,
};

const MB = 1024 * 1024;

/** Detecta GIF, WebP o PNG con varios cuadros leyendo la cabecera del archivo. */
export async function isAnimated(file: File): Promise<boolean> {
  if (file.type === "image/gif") return true; // un GIF casi siempre se sube por su animación
  if (file.type !== "image/webp" && file.type !== "image/png") return false;
  const head = new Uint8Array(await file.slice(0, 256 * 1024).arrayBuffer());
  let s = "";
  for (let i = 0; i < head.length; i++) s += String.fromCharCode(head[i]);
  if (file.type === "image/webp") return s.includes("ANIM");
  {
    // APNG: bloque acTL antes del primer IDAT
    const ac = s.indexOf("acTL");
    const id = s.indexOf("IDAT");
    return ac > 0 && (id < 0 || ac < id);
  }
}

/** Reduce una foto fija a `maxSide` px y la convierte a WebP. Si no gana nada, deja la original. */
async function shrinkImage(file: File, maxSide: number, quality: number): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const k = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const w = Math.round(bmp.width * k);
    const h = Math.round(bmp.height * k);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", quality));
    if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
  } catch {
    return file; // formato que el navegador no sabe abrir: se sube como vino
  }
}

function videoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (d: number | null) => {
      URL.revokeObjectURL(url);
      resolve(d);
    };
    v.preload = "metadata";
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? v.duration : null);
    v.onerror = () => done(null); // p. ej. MOV en HEVC en Chrome: no se puede leer aquí
    setTimeout(() => done(null), 8000);
    v.src = url;
  });
}

/**
 * kind: "wide" (portada/fondo) o "sticker" (calcomanía chica).
 * Devuelve el archivo listo para subir o un mensaje de error para la creadora.
 */
export async function prepareMedia(file: File, kind: "wide" | "sticker"): Promise<Prepared> {
  const type = file.type || "";
  const isVid = type.startsWith("video/") || /\.(mp4|webm|mov)$/i.test(file.name);
  if (isVid) {
    if (kind === "sticker") return { error: "Las calcomanías deben ser imagen (PNG, GIF o WebP)." };
    if (file.size > LIMITS.videoMB * MB) return { error: `El video debe pesar menos de ${LIMITS.videoMB} MB. Recórtalo o expórtalo en 720p.` };
    const d = await videoDuration(file);
    if (d && d > LIMITS.videoSeconds) return { error: `El video dura ${Math.round(d)} s. Para el fondo usa uno de ${LIMITS.videoSeconds} s o menos (se repite solo).` };
    return { file };
  }
  if (!/^image\/(jpeg|png|webp|gif)$/.test(type)) return { error: "Formato no compatible. Usa JPG, PNG, WebP, GIF, MP4 o WebM." };
  if (await isAnimated(file)) {
    if (file.size > LIMITS.animatedMB * MB)
      return { error: `La animación pesa ${(file.size / MB).toFixed(1)} MB. Usa una de menos de ${LIMITS.animatedMB} MB, o súbela como video MP4 (pesa mucho menos).` };
    return { file };
  }
  if (file.size > LIMITS.imageMB * MB) return { error: `La imagen debe pesar menos de ${LIMITS.imageMB} MB.` };
  return { file: await shrinkImage(file, kind === "wide" ? 2000 : 480, kind === "wide" ? 0.82 : 0.9) };
}
