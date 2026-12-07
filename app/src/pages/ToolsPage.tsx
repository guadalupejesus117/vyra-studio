import { Camera, Clapperboard, Compass, Sparkles } from 'lucide-react'
import { EmptyState, PageHeader } from '../components/Common'

const DIVISIONS = [
  { icon: Compass, name: 'VYRA Platform', description: 'Tu espacio digital, enlaces y comunidad.', tone: 'purple' },
  { icon: Clapperboard, name: 'VYRA Studio', description: 'Producción visual y contenido audiovisual.', tone: 'pink' },
  { icon: Camera, name: 'VYRA Management', description: 'Operación y acompañamiento de tu marca.', tone: 'violet' },
]

export function ToolsPage() {
  return (
    <div className="page">
      <PageHeader eyebrow="MIS HERRAMIENTAS" title="Tus herramientas" description="Aquí se conectarán los recursos de cada división de VYRA. En esta fase mostramos la estructura, sin funciones externas." />
      <div className="grid-3">
        {DIVISIONS.map(({ icon: Icon, name, description, tone }) => (
          <article className={`division-card division-card--${tone}`} key={name}>
            <span className="division-card__icon"><Icon size={22} /></span>
            <span className="badge badge--soft">PREPARACIÓN</span>
            <h3>{name}</h3>
            <p>{description}</p>
            <span className="division-card__foot">Disponible en una fase posterior</span>
          </article>
        ))}
      </div>
      <EmptyState
        icon={<Sparkles size={26} />}
        title="Todavía no hay herramientas conectadas"
        description="Cuando actives una división, aparecerá aquí. No mostramos plugins ni datos de demostración como resultados reales."
      />
    </div>
  )
}
