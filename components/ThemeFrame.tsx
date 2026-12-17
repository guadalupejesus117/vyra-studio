import type { CSSProperties, ReactNode } from "react";
import LoopVideo from "@/components/LoopVideo";
import { FONT_HREF, isVideo, resolveTheme, type ThemeConfig } from "@/lib/themes";

// Envuelve la página pública con el diseño elegido por la creadora.
// Si subió imagen de fondo, esa manda (con oscurecido y desenfoque opcionales).
// Si no, se usa la ilustración del ambiente elegido, que se funde con su color. Las decoraciones son SVG ligeros y se
// quedan quietas con "reducir movimiento".

const SHAPES: Record<string, string> = {
  hearts: "M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 5 6.3 5c2 0 3.3 1.1 5.7 3.4C14.4 6.1 15.7 5 17.7 5 21 5 23.1 8.3 21.6 11.7 19.5 16.4 12 21 12 21z",
  petals: "M12 3c3 3 5 6 4 10s-4 7-4 7-3-3-4-7 1-7 4-10z",
  stars: "M12 2l2.6 6.6L21.5 9l-5.3 4.5L17.9 21 12 17.3 6.1 21l1.7-7.5L2.5 9l6.9-.4z",
  candy: "M6 12a6 6 0 1012 0 6 6 0 10-12 0zM2 8l4 4-4 4zM22 8l-4 4 4 4z",
  clouds: "M6 18a4 4 0 010-8 6 6 0 0111.5-1.5A4.5 4.5 0 0118 18z",
  bubbles: "M12 4a8 8 0 100 16 8 8 0 100-16z",
};

// Posiciones fijas (no aleatorias) para que servidor y navegador pinten igual.
const SPOTS = [
  [4, 30, 22, 0], [92, 34, 16, 1.2], [8, 58, 14, 2.4], [88, 62, 26, 0.6], [3, 84, 18, 1.8],
  [94, 88, 14, 3], [12, 96, 12, 2.1],
];

// Calcomanías que cruzan la página: [alto %, tamaño px, segundos por vuelta, retraso, sentido]
const ROAM: [number, number, number, number, number][] = [
  [8, 70, 26, 0, 0], [24, 54, 34, -9, 1], [42, 80, 30, -17, 0], [58, 58, 38, -4, 1], [74, 66, 28, -21, 0], [88, 50, 36, -12, 1],
];

export default function ThemeFrame({
  theme,
  children,
  contained = false,
}: {
  theme: ThemeConfig | null;
  children: ReactNode;
  contained?: boolean; // vista previa dentro del editor
}) {
  const { tpl, accent, font, bgUrl, overlay, blur, light, stickers, roam } = resolveTheme(theme);
  const style = {
    "--t-accent": accent,
    "--t-font": font.css,
    background: tpl.bg,
  } as CSSProperties;
  const shape = !bgUrl ? SHAPES[tpl.deco] : undefined;
  const fontHref = FONT_HREF[font.key];

  return (
    <div className={`theme-frame ${light ? "t-light" : "t-dark"} t-${tpl.key}${contained ? " t-contained" : ""}`} style={style}>
      {fontHref && <link rel="stylesheet" href={fontHref} precedence="default" />}
      {bgUrl && (
        <div className="t-bgimg" aria-hidden="true">
          {isVideo(bgUrl) ? (
            <LoopVideo className={`t-bgimg-pic t-bgvid${blur ? " blur" : ""}`} src={bgUrl} label="Fondo animado" />
          ) : (
            <div className={`t-bgimg-pic${blur ? " blur" : ""}`} style={{ backgroundImage: `url("${bgUrl}")` }} />
          )}
          <div className="t-bgimg-shade" style={{ background: `rgba(9,6,16,${overlay / 100})` }} />
        </div>
      )}
      {!bgUrl && (
        <div className="t-art" aria-hidden="true">
          <div className="t-art-pic" style={{ backgroundImage: `url("${tpl.art}")` }} />
          <div className="t-art-fade" style={{ background: tpl.bg }} />
        </div>
      )}
      {shape && (
        <div className="t-deco" aria-hidden="true">
          {SPOTS.map(([x, y, s, d], i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              style={{ left: `${x}%`, top: `${y}%`, width: s * 1.5, height: s * 1.5, animationDelay: `${d}s` }}
            >
              <path d={shape} />
            </svg>
          ))}
        </div>
      )}
      {tpl.deco === "neon" && !bgUrl && <div className="t-neon-grid" aria-hidden="true" />}
      {roam && (
        <div className="t-roam" aria-hidden="true">
          {ROAM.map(([y, s, dur, delay, dir], i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={stickers[i % stickers.length]}
              alt=""
              decoding="async"
              className={dir ? "rev" : undefined}
              style={{ top: `${y}%`, width: s, animationDuration: `${dur}s, 4s`, animationDelay: `${delay}s, ${delay / 3}s` }}
            />
          ))}
        </div>
      )}
      <div className="theme-inner">{children}</div>
    </div>
  );
}
