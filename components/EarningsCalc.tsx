"use client";

import { useState } from "react";

// Calculadora sencilla: suscriptores × precio × (1 − comisión)
export default function EarningsCalc({ commission = 0.15 }: { commission?: number }) {
  const [subs, setSubs] = useState(100);
  const [price, setPrice] = useState(9);
  const gross = subs * price;
  const net = gross * (1 - commission);
  return (
    <div className="calc">
      <div className="pay-row">
        <label className="ce-hint" style={{ flex: 1 }}>
          Suscriptores
          <input className="auth-input" type="number" min={0} value={subs} onChange={(e) => setSubs(Number(e.target.value) || 0)} style={{ width: "100%" }} />
        </label>
        <label className="ce-hint" style={{ flex: 1 }}>
          Precio mensual (USD)
          <input className="auth-input" type="number" min={3} value={price} onChange={(e) => setPrice(Number(e.target.value) || 0)} style={{ width: "100%" }} />
        </label>
      </div>
      <p className="ce-hint" style={{ marginTop: 12 }}>Tú recibes al mes (después de la comisión de {Math.round(commission * 100)}%):</p>
      <b>${net.toLocaleString("en-US", { maximumFractionDigits: 0 })} USD</b>
    </div>
  );
}
