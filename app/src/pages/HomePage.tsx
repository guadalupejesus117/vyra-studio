import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, CheckCircle2, Compass, Sparkles, UserRound, Wrench } from 'lucide-react'
import { EmptyState, PageHeader } from '../components/Common'
import { useAuth } from '../context/AuthContext'

export function HomePage() {
  const { profile } = useAuth()
  const name = profile?.public_name || profile?.first_name || 'creadora'

  return (
    <div className="page">
      <PageHeader
        eyebrow="INICIO"
        title={`Hola, ${name}.`}
        description="Este es tu espacio privado en VYRA. Todo lo que configures aquí pertenece solo a tu cuenta."
      />

      <section className="hero-card">
        <div>
          <span className="eyebrow">TU ESPACIO ESTÁ LISTO</span>
          <h2>Bienvenida a tu universo creativo.</h2>
          <p>Puedes administrar tu perfil, tus preferencias y tus herramientas desde un solo lugar. Sin exposición pública y sin datos inventados.</p>
          <div className="hero-card__actions">
            <Link className="button button--primary" to="/perfil">Completar mi perfil <ArrowRight size={16} /></Link>
            <Link className="button button--ghost" to="/herramientas">Ver herramientas</Link>
          </div>
        </div>
        <div className="hero-card__visual" aria-hidden="true">
          <span className="orbit orbit-a" />
          <span className="orbit orbit-b" />
          <span className="hero-core"><Sparkles size={30} /></span>
        </div>
      </section>

      <div className="grid-3">
        <Link className="quick-card" to="/perfil">
          <UserRound size={20} />
          <h3>Mi perfil</h3>
          <p>Tu nombre público, usuario, foto y descripción.</p>
          <span>Administrar <ArrowRight size={14} /></span>
        </Link>
        <Link className="quick-card" to="/herramientas">
          <Wrench size={20} />
          <h3>Mis herramientas</h3>
          <p>El lugar donde vivirán tus herramientas de trabajo.</p>
          <span>Explorar <ArrowRight size={14} /></span>
        </Link>
        <Link className="quick-card" to="/configuracion">
          <Compass size={20} />
          <h3>Preferencias</h3>
          <p>Ajusta lo que quieres recibir de VYRA.</p>
          <span>Configurar <ArrowRight size={14} /></span>
        </Link>
      </div>

      <div className="section-heading">
        <h2>Actividad reciente</h2>
        <span className="muted">Próximamente</span>
      </div>
      <EmptyState
        icon={<CalendarDays size={26} />}
        title="Aún no hay actividad para mostrar"
        description="Cuando uses tus herramientas, los eventos aparecerán aquí. No mostramos cifras de demostración como si fueran reales."
      />
      <div className="inline-check"><CheckCircle2 size={16} /> Tu cuenta usa autenticación de Supabase y acceso por filas (RLS).</div>
    </div>
  )
}
