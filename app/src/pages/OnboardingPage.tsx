import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Camera, CheckCircle2, LogOut, Sparkles } from 'lucide-react'
import { Alert, BrandMark, Field } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { completeOnboarding, getAvatarUrl, uploadAvatar } from '../lib/auth'
import { validateOnboarding, type FieldErrors } from '../lib/validation'

const DEFAULT_PREFERENCES = {
  product_updates: true,
  creator_tips: true,
  community_news: false,
}

export function OnboardingPage() {
  const { session, profile, refreshProfile, signOut } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ publicName: '', username: '', country: '', bio: '' })
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!profile) return
    setForm({
      publicName: profile.public_name ?? '',
      username: profile.username ?? '',
      country: profile.country ?? '',
      bio: profile.bio ?? '',
    })
    setPreferences({ ...DEFAULT_PREFERENCES, ...(profile.preferences ?? {}) })
    void getAvatarUrl(profile.avatar_path).then(setAvatarPreview)
  }, [profile])

  useEffect(() => {
    if (!avatarFile) return
    const url = URL.createObjectURL(avatarFile)
    setAvatarPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [avatarFile])

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validateOnboarding(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSubmitting(true)
    setGeneralError('')
    try {
      const avatarPath = avatarFile ? await uploadAvatar(avatarFile) : profile?.avatar_path ?? null
      await completeOnboarding({
        publicName: form.publicName.trim(),
        username: form.username.trim().toLowerCase(),
        country: form.country.trim(),
        bio: form.bio.trim() || null,
        preferences,
        avatarPath,
      })
      await refreshProfile()
      navigate('/inicio', { replace: true })
    } catch (caught) {
      setGeneralError(caught instanceof Error ? caught.message : 'No pudimos completar tu configuración.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="onboarding">
      <header className="onboarding__top">
        <div className="onboarding__brand"><BrandMark small /><span>VYRA <b>STUDIO</b></span></div>
        <button className="button button--ghost button--small" type="button" onClick={() => void signOut().then(() => navigate('/login'))}>
          <LogOut size={15} /> Cerrar sesión
        </button>
      </header>

      <div className="onboarding__body">
        <div className="onboarding__intro">
          <span className="eyebrow">CONFIGURACIÓN INICIAL · 01</span>
          <h1>Tu espacio empieza aquí, {profile?.first_name || 'creadora'}.</h1>
          <p>Completa estos datos para personalizar VYRA. No necesitas crear una página pública: puedes usar la plataforma solo para administrar tus herramientas.</p>
          <div className="onboarding__points">
            <span><CheckCircle2 size={16} /> Tu información es privada.</span>
            <span><CheckCircle2 size={16} /> Podrás cambiarla cuando quieras.</span>
            <span><CheckCircle2 size={16} /> Sin cobros ni suscripciones en esta fase.</span>
          </div>
          <p className="onboarding__email">Cuenta: <strong>{session?.user.email}</strong></p>
        </div>

        <form className="onboarding__card" onSubmit={handleSubmit} noValidate>
          <div className="avatar-row">
            <div className="avatar-preview">
              {avatarPreview ? <img src={avatarPreview} alt="Vista previa de tu foto de perfil" /> : <Camera size={26} />}
            </div>
            <div>
              <label className="upload-button">
                <Camera size={15} /> Subir foto (opcional)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
                  hidden
                />
              </label>
              <p className="field__hint">JPG, PNG o WebP · máx. 2 MB</p>
            </div>
          </div>

          <div className="form-grid">
            <Field label="Nombre público" htmlFor="publicName" error={errors.publicName}>
              <input id="publicName" value={form.publicName} onChange={(e) => update('publicName', e.target.value)} placeholder="Cómo quieres que te conozcan" />
            </Field>
            <Field label="Nombre de usuario" htmlFor="username" error={errors.username} hint="Minúsculas, números y _ (3-30).">
              <input id="username" value={form.username} onChange={(e) => update('username', e.target.value.toLowerCase())} placeholder="tunombre" />
            </Field>
          </div>

          <Field label="País" htmlFor="country" error={errors.country}>
            <input id="country" value={form.country} onChange={(e) => update('country', e.target.value)} placeholder="Por ejemplo: México" />
          </Field>

          <Field label="Descripción (opcional)" htmlFor="bio">
            <textarea id="bio" rows={3} value={form.bio} onChange={(e) => update('bio', e.target.value)} placeholder="Cuéntanos brevemente qué haces" />
          </Field>

          <fieldset className="preferences">
            <legend>Preferencias iniciales</legend>
            {([
              ['product_updates', 'Novedades de producto'],
              ['creator_tips', 'Consejos para creadoras'],
              ['community_news', 'Noticias de la comunidad'],
            ] as const).map(([key, label]) => (
              <label className="checkbox" key={key}>
                <input
                  type="checkbox"
                  checked={Boolean(preferences[key])}
                  onChange={(event) => setPreferences((current) => ({ ...current, [key]: event.target.checked }))}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>

          {generalError ? <Alert>{generalError}</Alert> : null}

          <button className="button button--primary button--full" type="submit" disabled={submitting}>
            {submitting ? 'Guardando…' : <>Entrar a mi espacio <ArrowRight size={16} /></>}
          </button>
          <p className="form-note"><Sparkles size={14} /> Podrás editar todo después desde Mi perfil.</p>
        </form>
      </div>
    </div>
  )
}
