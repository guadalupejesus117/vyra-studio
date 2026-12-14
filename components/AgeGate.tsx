"use client";

import { useEffect, useState } from "react";
import Icon from "@/components/Icon";

// Aviso de mayoría de edad. Solo se muestra en páginas de creadoras +18
// (y en el filtro +18 de Explorar). El resto del sitio es de agencia general.
export default function AgeGate({ onConfirm }: { onConfirm?: () => void }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("vyra_age_ok") !== "1") setShow(true);
    else onConfirm?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!show) return null;
  return (
    <div className="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-gate-t">
      <div>
        <div className="age-badge">18+</div>
        <h2 id="age-gate-t">Contenido para mayores de edad</h2>
        <p>
          Esta página puede contener material para adultos. Para entrar confirma que tienes 18 años o más
          (o la mayoría de edad de tu país) y que aceptas los términos.
        </p>
        <div className="hero-actions">
          <button
            className="button button-primary"
            onClick={() => {
              localStorage.setItem("vyra_age_ok", "1");
              setShow(false);
              onConfirm?.();
            }}
          >
            Tengo 18 años o más <Icon name="arrow" />
          </button>
          <a className="button button-light" href="/explorar">
            Salir
          </a>
        </div>
      </div>
    </div>
  );
}
