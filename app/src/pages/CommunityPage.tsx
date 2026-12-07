import { Users } from 'lucide-react'
import { EmptyState, PageHeader } from '../components/Common'

export function CommunityPage() {
  return (
    <div className="page">
      <PageHeader eyebrow="COMUNIDAD" title="Comunidad" description="Un espacio reservado para la comunidad de creadoras de VYRA. Aún en preparación." />
      <EmptyState
        icon={<Users size={26} />}
        title="La comunidad estará disponible pronto"
        description="No hay miembros, mensajes ni estadísticas de demostración. Esta sección se activará en una fase posterior."
      />
    </div>
  )
}
