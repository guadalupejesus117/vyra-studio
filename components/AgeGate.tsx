"use client";

import { useEffect, useState } from "react";

// Aviso de mayoría de edad a la entrada del sitio. Solo aparece si NEXT_PUBLIC_ADULT_MODE=1.
export default function AgeGate() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_ADULT_MODE !== "1") return; // solo en modo +18
    if (localStorage.getItem("vyra_age_ok") !== "1") setShow(true);
  }, []);
  if (!show) return null;
  return (
    <div className="age-gate" role="dialog" aria-modal="true">
      <div>
        <h2>Solo mayores de 18</h2>
        <p>
          Este sitio puede contener material para adultos. Al entrar confirmas que tienes 18 años
          o más (o la mayoría de edad de tu país) y que aceptas los términos.
        </p>
        <div className="hero-actions">
          <button
            className="button button-primary"
            onClick={() => {
              localStorage.setItem("vyra_age_ok", "1");
              setShow(false);
            }}
          >
            Tengo 18 o más <span>↗</span>
          </button>
          <a className="button button-light" href="https://www.google.com">
            Salir
          </a>
        </div>
      </div>
    </div>
  );
}
