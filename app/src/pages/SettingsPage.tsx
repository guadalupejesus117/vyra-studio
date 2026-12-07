import { useState, type FormEvent } from 'react'
import { Save, SlidersHorizontal } from 'lucide-react'
import { Alert, PageHeader } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { updateProfile } from '../lib/auth'

const OPTIONS = [
  { key: 'product_updates', label: 'Novedades de producto', description: 'Cambios y mejoras de VYRA.' },
  { key: 'creator_tips', label: 'Consejos para creadoras', description: 'Recursos para tu trabajo creativo.' },
  { key: 'community_news', label: 'Noticias de la comunidad', description: 'Avisos de la comunidad VYRA.' },
] as const

export function SettingsPage() {
  const { profile, refreshProfile } = useAuth()
  const [preferences, setPreferences] = useState<Record<string, boolean>>(profile?.preferences ?? {})
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      await updateProfile({ preferences })
      await refreshProfile()
      setMessage({ kind: 'success', text: 'Tus preferencias se guardaron.' })
    } catch (caught) {
      setMessage({ kind: 'error', text: caught instanceof Error ? caught.message : 'No pudimos guardar tus preferencias.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page">
      <PageHeader eyebrow="CONFIGURACIÓN" title="Preferencias" description="Elige qué tipo de información quieres recibir dentro de VYRA." />
      <form className="panel" onSubmit={handleSubmit}>
        <div className="settings-list">
          {OPTIONS.map((option) => (
            <label className="setting-row" key={option.key}>
              <span className="setting-row__icon"><SlidersHorizontal size={17} /></span>
              <span className="setting-row__text">
                <strong>{option.label}</strong>
                <small>{option.description}</small>
              </span>
              <input
                type="checkbox"
                checked={Boolean(preferences[option.key])}
                onChange={(event) => setPreferences((current) => ({ ...current, [option.key]: event.target.checked }))}
              />
            </label>
          ))}
        </div>
        {message ? <Alert kind={message.kind}>{message.text}</Alert> : null}
        <button className="button button--primary" type="submit" disabled={saving}>
          <Save size={16} /> {saving ? 'Guardando…' : 'Guardar preferencias'}
        </button>
      </form>
    </div>
  )
}
