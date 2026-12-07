import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  CreditCard, LayoutDashboard, LogOut, Menu, Settings, ShieldCheck,
  UserRound, Users, Wrench, X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { BrandMark, Loader } from './Common'
import { getAvatarUrl } from '../lib/auth'
import { useEffect } from 'react'

const NAV = [
  { to: '/inicio', label: 'Inicio', icon: LayoutDashboard },
  { to: '/perfil', label: 'Mi perfil', icon: UserRound },
  { to: '/herramientas', label: 'Mis herramientas', icon: Wrench },
  { to: '/membresias', label: 'Membresías', icon: CreditCard },
  { to: '/comunidad', label: 'Comunidad', icon: Users },
  { to: '/configuracion', label: 'Configuración', icon: Settings },
  { to: '/seguridad', label: 'Seguridad', icon: ShieldCheck },
] as const

export function DashboardShell() {
  const { profile, session, signOut, loading } = useAuth()
  const navigate = useNavigate()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void getAvatarUrl(profile?.avatar_path ?? null).then((url) => {
      if (active) setAvatarUrl(url)
    })
    return () => { active = false }
  }, [profile?.avatar_path])

  if (loading) return <div className="center-screen"><Loader label="Preparando tu espacio…" /></div>

  const displayName = profile?.public_name || profile?.first_name || 'Creadora'
  const initials = displayName.slice(0, 2).toUpperCase()

  async function handleSignOut() {
    await signOut()
    navigate('/login', { replace: true })
  }

  const navItems = (
    <>
      {NAV.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) => `nav-item${isActive ? ' nav-item--active' : ''}`}
          onClick={() => setDrawerOpen(false)}
        >
          <Icon size={18} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
      <button type="button" className="nav-item nav-item--logout" onClick={() => void handleSignOut()}>
        <LogOut size={18} aria-hidden="true" />
        <span>Cerrar sesión</span>
      </button>
    </>
  )

  return (
    <div className="dashboard">
      {drawerOpen ? <button className="drawer-overlay" aria-label="Cerrar menú" onClick={() => setDrawerOpen(false)} /> : null}

      <aside className={`sidebar${drawerOpen ? ' sidebar--open' : ''}`}>
        <div className="sidebar__brand">
          <BrandMark small />
          <span>VYRA <b>STUDIO</b></span>
          <button className="sidebar__close" onClick={() => setDrawerOpen(false)} aria-label="Cerrar menú"><X size={18} /></button>
        </div>
        <div className="sidebar__label">ESPACIO DE CREADORA</div>
        <nav className="sidebar__nav" aria-label="Navegación del panel">{navItems}</nav>
        <div className="sidebar__foot">
          <a href="/vyra-studio/">← Volver al sitio</a>
          <span>VYRA / 2026</span>
        </div>
      </aside>

      <div className="dashboard__main">
        <header className="topbar">
          <button className="menu-button" onClick={() => setDrawerOpen(true)} aria-label="Abrir menú">
            <Menu size={20} />
          </button>
          <div className="topbar__identity">
            <span className="topbar__greeting">Hola, {displayName}</span>
            <span className="topbar__email">{session?.user.email}</span>
          </div>
          <div className="topbar__right">
            <span className="plan-badge">CREADORA</span>
            <div className="avatar">
              {avatarUrl ? <img src={avatarUrl} alt={`Foto de ${displayName}`} /> : <span>{initials}</span>}
            </div>
          </div>
        </header>

        <main className="content"><Outlet /></main>
      </div>
    </div>
  )
}
