import type { ReactNode } from 'react'
import { BrandMark } from './Common'

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-aside__top">
          <BrandMark />
          <span className="auth-aside__wordmark">VYRA <b>STUDIO</b></span>
        </div>
        <div className="auth-aside__body">
          <span className="eyebrow">{eyebrow}</span>
          <h2>Tu universo.<br />Bajo control.</h2>
          <p>Una plataforma privada para creadoras que construyen marcas con intención.</p>
          <div className="auth-aside__features">
            <span><i /> Espacio propio y protegido</span>
            <span><i /> Herramientas en un solo lugar</span>
            <span><i /> Diseñado para creadoras independientes</span>
          </div>
        </div>
        <div className="auth-aside__bottom">
          <span>VYRA / CREATOR PLATFORM</span>
          <span>© 2026</span>
        </div>
      </aside>

      <main className="auth-main">
        <a className="auth-back" href="/vyra-studio/">← Volver al sitio</a>
        <div className="auth-card">
          <div className="auth-card__head">
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          {children}
          {footer ? <div className="auth-card__footer">{footer}</div> : null}
        </div>
      </main>
    </div>
  )
}
