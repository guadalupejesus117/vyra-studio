import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle2, KeyRound, LogOut, MailCheck, ShieldCheck } from 'lucide-react'
import { Alert, Field, PageHeader, PasswordField } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { resendVerification, updatePassword } from '../lib/auth'
import { validateNewPassword } from '../lib/validation'

export function SecurityPage() {
  const { session, signOut } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  const verified = Boolean(session?.user.email_confirmed_at)
  const email = session?.user.email ?? ''

  async function handlePassword(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validateNewPassword(password, confirm)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSaving(true)
    setMessage(null)
    try {
      await updatePassword(password)
      setPassword('')
      setConfirm('')
      setMessage({ kind: 'success', text: 'Tu contraseña se actualizó.' })
    } catch (caught) {
      setMessage({ kind: 'error', text: caught instanceof Error ? caught.message : 'No pudimos actualizar tu contraseña.' })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page">
      <PageHeader eyebrow="SEGURIDAD" title="Seguridad de tu cuenta" description="Supabase Auth gestiona tus contraseñas. VYRA nunca las almacena manualmente." />

      <div className="grid-2">
        <div className="panel">
          <div className="panel__title"><MailCheck size={19} /> Verificación de correo</div>
          <p className="muted">{email}</p>
          <div className={`status-line${verified ? ' status-line--ok' : ''}`}>
            {verified ? <CheckCircle2 size={17} /> : <ShieldCheck size={17} />}
            {verified ? 'Correo verificado' : 'Correo pendiente de verificación'}
          </div>
          {!verified ? (
            <button
              className="button button--ghost"
              type="button"
              onClick={async () => {
                try {
                  await resendVerification(email)
                  setMessage({ kind: 'success', text: 'Correo de verificación reenviado.' })
                } catch (caught) {
                  setMessage({ kind: 'error', text: caught instanceof Error ? caught.message : 'No pudimos reenviar el correo.' })
                }
              }}
            >
              Reenviar verificación
            </button>
          ) : null}
        </div>

        <div className="panel">
          <div className="panel__title"><KeyRound size={19} /> Cambiar contraseña</div>
          <form onSubmit={handlePassword} noValidate>
            <Field label="Nueva contraseña" htmlFor="securityPassword" error={errors.password}>
              <PasswordField id="securityPassword" autoComplete="new-password" value={password} onChange={setPassword} />
            </Field>
            <Field label="Confirmar contraseña" htmlFor="securityConfirm" error={errors.confirmPassword}>
              <PasswordField id="securityConfirm" autoComplete="new-password" value={confirm} onChange={setConfirm} />
            </Field>
            <button className="button button--primary" type="submit" disabled={saving}>
              <KeyRound size={16} /> {saving ? 'Guardando…' : 'Actualizar contraseña'}
            </button>
          </form>
        </div>
      </div>

      {message ? <Alert kind={message.kind}>{message.text}</Alert> : null}

      <div className="panel panel--danger">
        <div className="panel__title"><LogOut size={19} /> Cerrar sesión</div>
        <p className="muted">Cierra tu acceso en este dispositivo. Tus datos permanecen protegidos en tu cuenta.</p>
        <button className="button button--danger" type="button" onClick={() => void signOut().then(() => navigate('/login', { replace: true }))}>
          <LogOut size={16} /> Cerrar sesión
        </button>
      </div>
    </div>
  )
}
