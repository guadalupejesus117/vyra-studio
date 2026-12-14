import type { CSSProperties, ReactNode } from "react";
import { resolveTheme, type ThemeConfig } from "@/lib/themes";

// Envuelve la página pública con el estilo elegido por la creadora.
// Las decoraciones son SVG/CSS ligeros (sin imágenes que descargar) y se
// quedan quietas si el teléfono pide "reducir movimiento".

const SHAPES: Record<string, string> = {
  hearts: "M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 5 6.3 5c2 0 3.3 1.1 5.7 3.4C14.4 6.1 15.7 5 17.7 5 21 5 23.1 8.3 21.6 11.7 19.5 16.4 12 21 12 21z",
  petals: "M12 3c3 3 5 6 4 10s-4 7-4 7-3-3-4-7 1-7 4-10z",
  stars: "M12 2l2.6 6.6L21.5 9l-5.3 4.5L17.9 21 12 17.3 6.1 21l1.7-7.5L2.5 9l6.9-.4z",
  candy: "M6 12a6 6 0 1012 0 6 6 0 10-12 0zM2 8l4 4-4 4zM22 8l-4 4 4 4z",
  clouds: "M6 18a4 4 0 010-8 6 6 0 0111.5-1.5A4.5 4.5 0 0118 18z",
  bubbles: "M12 4a8 8 0 100 16 8 8 0 100-16z",
};

// Posiciones fijas (no aleatorias) para que el servidor y el navegador pinten igual.
const SPOTS = [
  [6, 8, 26, 0], [88, 12, 18, 1.2], [14, 38, 16, 2.4], [80, 44, 30, 0.6], [4, 70, 22, 1.8],
  [92, 76, 16, 3], [48, 4, 14, 2.1], [60, 88, 20, 0.9], [30, 92, 14, 2.7], [70, 26, 12, 1.5],
];

export default function ThemeFrame({ theme, children }: { theme: ThemeConfig | null; children: ReactNode }) {
  const { tpl, accent, font, bgUrl } = resolveTheme(theme);
  const style = {
    "--t-accent": accent,
    "--t-font": font.css,
    background: bgUrl ? `linear-gradient(#0008,#000a), url("${bgUrl}") center/cover fixed` : tpl.bg,
  } as CSSProperties;
  const shape = SHAPES[tpl.deco];

  const fontHref =
    font.key === "redonda"
      ? "https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700&display=swap"
      : font.key === "firma"
        ? "https://fonts.googleapis.com/css2?family=Pacifico&display=swap"
        : null;

  return (
    <div className={`theme-frame ${tpl.light && !bgUrl ? "t-light" : "t-dark"} t-${tpl.key}`} style={style}>
      {fontHref && <link rel="stylesheet" href={fontHref} precedence="default" />}
      {shape && (
        <div className="t-deco" aria-hidden="true">
          {SPOTS.map(([x, y, s, d], i) => (
            <svg
              key={i}
              viewBox="0 0 24 24"
              style={{ left: `${x}%`, top: `${y}%`, width: s * 1.6, height: s * 1.6, animationDelay: `${d}s` }}
            >
              <path d={shape} />
            </svg>
          ))}
        </div>
      )}
      {tpl.deco === "neon" && <div className="t-neon-grid" aria-hidden="true" />}
      <div className="theme-inner">{children}</div>
    </div>
  );
}
