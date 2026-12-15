"use client";

import { useEffect, useRef } from "react";

// Video corto en bucle, sin sonido. Solo se descarga y reproduce cuando está a la vista,
// para que la página cargue rápido en celular. Si la persona pidió "reducir movimiento",
// se queda en pausa en el primer cuadro.
export default function LoopVideo({
  src,
  className = "",
  label,
  style,
}: {
  src: string;
  className?: string;
  label: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) v.src = src;
          if (!still) v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [src]);
  return <video ref={ref} className={className} style={style} data-src={src} muted loop playsInline preload="none" aria-label={label} />;
}
