"use client";

import { useEffect, useState } from "react";

// Muestra el precio aproximado en la moneda del visitante (solo informativo:
// el procesador cobra y convierte).
const REGION_CURRENCY: Record<string, string> = {
  MX: "MXN", CO: "COP", AR: "ARS", CL: "CLP", PE: "PEN", ES: "EUR", BR: "BRL",
  GB: "GBP", CA: "CAD", AU: "AUD", JP: "JPY", DE: "EUR", FR: "EUR", IT: "EUR",
  GT: "GTQ", DO: "DOP", UY: "UYU", BO: "BOB", PY: "PYG", CR: "CRC", VE: "USD",
};

let ratesPromise: Promise<Record<string, number> | null> | null = null;

export default function LocalPrice({ usd }: { usd: number }) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    const region = (navigator.language.split("-")[1] || "").toUpperCase();
    const cur = REGION_CURRENCY[region];
    if (!cur || cur === "USD") return;
    ratesPromise ??= fetch("/api/fx")
      .then((r) => r.json())
      .then((j: { rates: Record<string, number> | null }) => j.rates)
      .catch(() => null);
    ratesPromise.then((rates) => {
      const r = rates?.[cur];
      if (!r) return;
      const v = new Intl.NumberFormat(navigator.language, {
        style: "currency",
        currency: cur,
        maximumFractionDigits: 0,
      }).format(usd * r);
      setText(`≈ ${v}`);
    });
  }, [usd]);

  if (!text) return null;
  return <div className="plan-sub">{text} en tu moneda</div>;
}
