import { useEffect, useState, type FormEvent } from 'react'
import { Camera, Save } from 'lucide-react'
import { Alert, Field, PageHeader } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { getAvatarUrl, updateProfile, uploadAvatar } from '../lib/auth'

export function ProfilePage() {
  const { profile, refreshProfile } = useAuth()
  const [form, setForm] = useState({ publicName: '', username: '', bio: '', country: '' })
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!profile) return
    setForm({
      publicName: profile.public_name ?? '',
      username: profile.username ?? '',
      bio: profile.bio ?? '',
      country: profile.country ?? '',
    })
    void getAvatarUrl(profile.avatar_path ?? null).then(setAvatarPreview)
  }, [profile])

  useEffect(() => {
    if (!avatarFile) return
    const url = URL.createObjectURL(avatarFile)
    setAvatarPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [avatarFile])

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const avatarPath = avatarFile ? await uploadAvatar(avatarFile) : profile?.avatar_path ?? null
      await updateProfile({
        public_name: form.publicName.trim() || null,
        username: form.username.trim().toLowerCase() || null,
        bio: form.bio.trim() || null,
        country: form.country.trim() || null,
        avatar_path: avatarPath,
      })
      await refreshProfile()
      setAvatarFile(null)
      setMessage({ kind: 'success', text: 'Tu perfil se guardó correctamente.' })
    } catch (caught) {
      setMessage({ kind: 'error', text: caught instanceof Error ? caught.message : 'No pudimos guardar tu perfil.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page">
      <PageHeader eyebrow="MI PERFIL" title="Tu identidad en VYRA" description="Estos datos son privados de tu cuenta y solo tú puedes consultarlos y editarlos." />
      <form className="panel" onSubmit={handleSubmit}>
        <div className="avatar-row">
          <div className="avatar-preview avatar-preview--large">
            {avatarPreview ? <img src={avatarPreview} alt="Tu foto de perfil" /> : <Camera size={30} />}
          </div>
          <div>
            <label className="upload-button">
              <Camera size={15} /> Cambiar foto
              <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)} />
            </label>
            <p className="field__hint">Almacenamiento privado · máx. 2 MB</p>
          </div>
        </div>

        <div className="form-grid">
          <Field label="Nombre público" htmlFor="profilePublicName">
            <input id="profilePublicName" value={form.publicName} onChange={(e) => setForm({ ...form, publicName: e.target.value })} />
          </Field>
          <Field label="Nombre de usuario" htmlFor="profileUsername" hint="Minúsculas, números y _ (3-30).">
            <input id="profileUsername" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} />
          </Field>
        </div>
        <Field label="País" htmlFor="profileCountry">
          <input id="profileCountry" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} placeholder="Por ejemplo: México" />
        </Field>
        <Field label="Descripción" htmlFor="profileBio">
          <textarea id="profileBio" rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Cuéntanos qué haces" />
        </Field>
        <div className="panel__info">Correo de la cuenta: <strong>{profile?.email}</strong> · no se puede cambiar desde esta pantalla.</div>
        {message ? <Alert kind={message.kind}>{message.text}</Alert> : null}
        <button className="button button--primary" type="submit" disabled={saving}>
          <Save size={16} /> {saving ? 'Guardando…' : 'Guardar cambios'}
        </button>
      </form>
    </div>
  )
}
