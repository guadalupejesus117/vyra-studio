import { useId } from "react";

// Logo de Enlazo Studio: dos eslabones de cadena (un link). El primero toma el
// color del texto y el segundo va en el rosa de la marca; el hueco donde se
// cruzan se recorta con una máscara, así funciona sobre cualquier fondo.
// `animated` (portada): el eslabón rosa entra y se engancha con un rebote corto.
// Respeta prefers-reduced-motion.
const LINK = { x: -26, y: -13, width: 52, height: 26, rx: 13 };

export default function BrandMark({ size = 36, animated = false, className = "" }: { size?: number; animated?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={`brand-mark${animated ? " is-animated" : ""}${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      role="img"
      aria-label="Enlazo Studio"
      focusable="false"
    >
      <defs>
        <mask id={`m${id}`} maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
          <rect width="100" height="100" fill="#fff" />
          <g transform="translate(64 36) rotate(-45)">
            <rect {...LINK} fill="none" stroke="#000" strokeWidth="17" />
          </g>
        </mask>
      </defs>
      <g mask={`url(#m${id})`}>
        <g transform="translate(36 64) rotate(-45)">
          <rect {...LINK} fill="none" stroke="currentColor" strokeWidth="9" />
        </g>
      </g>
      <g className="bm-link">
        <g transform="translate(64 36) rotate(-45)">
          <rect {...LINK} fill="none" stroke="#ff4f8b" strokeWidth="9" />
        </g>
      </g>
    </svg>
  );
}
