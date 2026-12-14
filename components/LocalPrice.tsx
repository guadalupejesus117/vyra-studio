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
    // País: del idioma del navegador o, si no lo dice, de su zona horaria
    const TZ: Record<string, string> = { "America/Mexico_City": "MX", "America/Monterrey": "MX", "America/Tijuana": "MX", "America/Cancun": "MX", "America/Merida": "MX", "America/Chihuahua": "MX", "America/Hermosillo": "MX", "America/Bogota": "CO", "America/Argentina/Buenos_Aires": "AR", "America/Santiago": "CL", "America/Lima": "PE", "Europe/Madrid": "ES", "America/Sao_Paulo": "BR", "Europe/London": "GB", "America/Guatemala": "GT", "America/Santo_Domingo": "DO", "America/Montevideo": "UY", "America/Costa_Rica": "CR" };
    const region = ((navigator.language.split("-")[1] || "").toUpperCase()) || TZ[Intl.DateTimeFormat().resolvedOptions().timeZone] || "";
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
        currencyDisplay: "narrowSymbol",
        maximumFractionDigits: 0,
      }).format(usd * r);
      setText(`≈ ${v} ${cur}`);
    });
  }, [usd]);

  if (!text) return null;
  return <div className="plan-local">{text} aprox.</div>;
}
