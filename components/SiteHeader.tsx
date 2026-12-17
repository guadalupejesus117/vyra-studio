"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "@/lib/useSession";
import Icon from "@/components/Icon";
import BrandMark from "@/components/BrandMark";

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const s = useSession();

  const authLinks = s.userId ? (
    <>
      {s.role === "admin" && <Link href="/admin">Admin</Link>}
      <Link href="/panel">Mi panel</Link>
    </>
  ) : (
    <Link href="/login">Iniciar sesión</Link>
  );

  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Enlazo Studio inicio">
        <BrandMark />
        <span>
          <span className="wordmark">enlazo <b>Studio</b></span>
        </span>
      </Link>
      <nav
        className={`main-nav${open ? " open" : ""}`}
        aria-label="Navegación principal"
        onClick={() => setOpen(false)}
      >
        <Link href="/explorar">Explorar</Link>
        <Link href="/servicios">Servicios</Link>
        <Link href="/creadoras">Vender mi Telegram</Link>
        <span className="nav-mobile-only">{authLinks}</span>
      </nav>
      <div className="header-actions">
        <span className="login-link header-auth">{authLinks}</span>
        <Link className="button button-small button-light" href="/explorar">
          Explorar <Icon name="arrow" />
        </Link>
      </div>
      <button
        className="menu-toggle"
        type="button"
        aria-label="Abrir menú"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
      </button>
    </header>
  );
}
