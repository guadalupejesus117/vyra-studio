"use client";

import { useEffect, useRef } from "react";

// Video corto en bucle, sin sonido. Solo se descarga y reproduce cuando está a la vista,
// para que la página cargue rápido en celular. Si la persona pidió "reducir movimiento",
// o tiene activado el ahorro de datos, se queda quieto en el primer cuadro.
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
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;
    const still = saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Pestaña en segundo plano: no gastar batería.
    const onVis = () => {
      if (document.hidden) v.pause();
      else if (!still && v.src && v.getBoundingClientRect().bottom > 0) v.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          if (!v.src) {
            if (still) v.preload = "metadata"; // muestra el primer cuadro sin reproducir
            v.src = src;
          }
          if (!still) v.play().catch(() => {});
        } else {
          v.pause();
        }
      },
      { rootMargin: "200px" }
    );
    io.observe(v);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [src]);
  return <video ref={ref} className={className} style={style} data-src={src} muted loop playsInline preload="none" aria-label={label} />;
}
