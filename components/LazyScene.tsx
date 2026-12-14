"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// Carga la escena 3D aparte y solo cuando el navegador ya terminó lo importante.
const HeroScene = dynamic(() => import("./HeroScene"), { ssr: false });

export default function LazyScene(props: { colors?: [string, string]; className?: string }) {
  const [go, setGo] = useState(false);
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => setGo(true), { timeout: 2500 });
    else setTimeout(() => setGo(true), 1200);
  }, []);
  return go ? <HeroScene {...props} /> : null;
}
