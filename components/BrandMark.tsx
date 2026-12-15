import { useId } from "react";

// Logo de VYRA: cámara en degradado morado-rosa, la V en el lente y una corona
// dorada encima. `animated` (portada): la corona cae con un rebote corto y el
// lente tiene un brillo que pasa despacio. Respeta prefers-reduced-motion.
export default function BrandMark({ size = 36, animated = false, className = "" }: { size?: number; animated?: boolean; className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={`brand-mark${animated ? " is-animated" : ""}${className ? ` ${className}` : ""}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role="img"
      aria-label="VYRA"
      focusable="false"
    >
      <defs>
        <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c4dff" />
          <stop offset="1" stopColor="#e0459b" />
        </linearGradient>
        <linearGradient id={`o${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe08a" />
          <stop offset="1" stopColor="#f5a524" />
        </linearGradient>
        <clipPath id={`l${id}`}>
          <circle cx="32" cy="38" r="15" />
        </clipPath>
      </defs>
      <path
        className="bm-crown"
        d="M22 19 20 8l6.5 5L32 5l5.5 8L44 8l-2 11Z"
        fill={`url(#o${id})`}
        stroke={`url(#o${id})`}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x="3" y="18" width="58" height="40" rx="11" fill={`url(#b${id})`} />
      <circle cx="32" cy="38" r="15" fill="#140f1f" />
      <g clipPath={`url(#l${id})`}>
        <rect className="bm-glint" x="8" y="20" width="9" height="40" fill="#fff" opacity=".14" transform="rotate(25 32 38)" />
      </g>
      <circle cx="32" cy="38" r="15" fill="none" stroke="#fff" strokeOpacity=".25" strokeWidth="1.5" />
      <path d="M24.5 30.5 32 46l7.5-15.5" fill="none" stroke="#fff" strokeWidth="4.6" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx="52" cy="26" r="2.6" fill="#fff" fillOpacity=".85" />
    </svg>
  );
}
