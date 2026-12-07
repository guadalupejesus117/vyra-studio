import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { KeyRound } from 'lucide-react'
import { AuthShell } from '../components/AuthShell'
import { Alert, Field, PasswordField } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { updatePassword } from '../lib/auth'
import { validateNewPassword } from '../lib/validation'

export function UpdatePasswordPage() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && !session) {
    return (
      <AuthShell
        eyebrow="RECUPERACIÓN"
        title="Enlace no válido"
        subtitle="Necesitas abrir el enlace de recuperación desde tu correo."
        footer={<Link to="/forgot-password">Pedir un enlace nuevo</Link>}
      >
        <Alert>La sesión de recuperación no está activa. Solicita un enlace nuevo.</Alert>
      </AuthShell>
    )
  }
  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const nextErrors = validateNewPassword(password, confirm)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSubmitting(true)
    setGeneralError('')
    try {
      await updatePassword(password)
      navigate('/inicio', { replace: true })
    } catch (caught) {
      setGeneralError(caught instanceof Error ? caught.message : 'No pudimos cambiar la contraseña.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="NUEVA CONTRASEÑA"
      title="Elige una contraseña"
      subtitle="Debe cumplir nuestros requisitos de seguridad."
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {generalError ? <Alert>{generalError}</Alert> : null}
        <Field label="Nueva contraseña" htmlFor="newPassword" error={errors.password}>
          <PasswordField id="newPassword" autoComplete="new-password" value={password} onChange={setPassword} />
        </Field>
        <Field label="Confirmar contraseña" htmlFor="confirmNewPassword" error={errors.confirmPassword}>
          <PasswordField id="confirmNewPassword" autoComplete="new-password" value={confirm} onChange={setConfirm} />
        </Field>
        <button className="button button--primary button--full" type="submit" disabled={submitting}>
          {submitting ? 'Guardando…' : <><KeyRound size={16} /> Guardar contraseña</>}
        </button>
      </form>
    </AuthShell>
  )
}
