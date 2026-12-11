import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="site-header">
      <Link className="brand" href="/" aria-label="VYRA STUDIO inicio">
        <span className="brand-mark">V</span>
        <span>
          VYRA <b>STUDIO</b>
        </span>
      </Link>
      <nav className="main-nav" aria-label="Navegación principal">
        <Link href="/explorar">Explorar</Link>
        <Link href="/#platform">Platform</Link>
        <Link href="/#about">Nosotros</Link>
      </nav>
      <div className="header-actions">
        <Link className="login-link" href="/login">
          Iniciar sesión
        </Link>
        <Link className="button button-small button-light" href="/explorar">
          Explorar <span>↗</span>
        </Link>
      </div>
    </header>
  );
}
