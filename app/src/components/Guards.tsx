import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Alert, Loader } from './Common'

function ConfigurationNotice() {
  return (
    <div className="center-screen">
      <div className="notice-card">
        <h1>Configura Supabase para continuar</h1>
        <p>
          Esta fase requiere un proyecto de Supabase. Copia <code>.env.example</code> a{' '}
          <code>.env.local</code> y completa <code>VITE_SUPABASE_URL</code> y{' '}
          <code>VITE_SUPABASE_ANON_KEY</code>. Después aplica la migración{' '}
          <code>supabase/migrations/0001_creator_accounts.sql</code>.
        </p>
        <Alert kind="info">No se usan claves secretas ni service_role en el navegador.</Alert>
      </div>
    </div>
  )
}

export function RequireAuth() {
  const { session, loading, configured } = useAuth()
  const location = useLocation()

  if (!configured) return <ConfigurationNotice />
  if (loading) return <div className="center-screen"><Loader label="Verificando tu sesión…" /></div>
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}

export function RequireProfile() {
  const { profile, loading } = useAuth()
  if (loading) return <div className="center-screen"><Loader label="Preparando tu espacio…" /></div>
  if (!profile?.onboarding_completed) return <Navigate to="/onboarding" replace />
  return <Outlet />
}
