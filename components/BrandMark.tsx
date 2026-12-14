import { useId } from "react";

// Logo de VYRA ("Apertura"): círculo con degradado y una V recortada, como
// el diafragma de una cámara. El recorte es transparente (máscara), así que
// funciona sobre cualquier fondo. `animated` gira el degradado muy despacio.
export default function BrandMark({ size = 34, animated = false, className = "" }: { size?: number; animated?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={`brand-mark${animated ? " is-animated" : ""}${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="VYRA"
      focusable="false"
    >
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset=".6" stopColor="#ec4899" />
          <stop offset="1" stopColor="#fb923c" />
        </linearGradient>
        <mask id={`m${id}`}>
          <circle cx="24" cy="24" r="22" fill="#fff" />
          <path d="M5 5.5 24 41 43 5.5" fill="none" stroke="#000" strokeWidth="7.5" strokeLinejoin="miter" />
        </mask>
      </defs>
      <g mask={`url(#m${id})`}>
        <g className="bm-spin">
          <circle cx="24" cy="24" r="24" fill={`url(#g${id})`} />
        </g>
      </g>
    </svg>
  );
}
