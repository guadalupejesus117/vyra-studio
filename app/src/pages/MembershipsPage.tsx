import { CreditCard, ShieldCheck } from 'lucide-react'
import { EmptyState, PageHeader } from '../components/Common'

export function MembershipsPage() {
  return (
    <div className="page">
      <PageHeader eyebrow="MEMBRESÍAS" title="Membresías" description="Preparación visual de tu área de membresías. No hay cobros ni suscripciones activas en esta fase." />
      <div className="notice-banner">
        <ShieldCheck size={20} />
        <div><strong>Sin procesadores de pago.</strong><span> VYRA no conecta Stripe ni otros cobros en esta versión.</span></div>
      </div>
      <EmptyState
        icon={<CreditCard size={26} />}
        title="No tienes membresías activas"
        description="Cuando las membresías estén disponibles, podrás administrarlas desde aquí. No se muestran precios ni planes ficticios."
      />
    </div>
  )
}
