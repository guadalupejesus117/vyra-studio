"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";

// Botón fijo abajo en el celular; se oculta cuando los planes ya están en pantalla.
export default function StickyCta({ label }: { label: string }) {
  const [hide, setHide] = useState(false);
  useEffect(() => {
    const el = document.getElementById("planes");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setHide(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <a className={`cp-sticky${hide ? " is-hidden" : ""}`} href="#planes">
      {label} <Icon name="down" />
    </a>
  );
}
