import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import { AuthShell } from '../components/AuthShell'
import { Alert, Field } from '../components/Common'
import { resetPassword } from '../lib/auth'
import { validateEmail } from '../lib/validation'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const emailError = validateEmail(email)
    if (emailError) return setError(emailError)
    setError('')
    setSubmitting(true)
    try {
      await resetPassword(email)
      setSent(true)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No pudimos enviar el correo.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="RECUPERACIÓN"
      title="Restablece tu contraseña"
      subtitle="Te enviaremos un enlace seguro a tu correo."
      footer={<Link to="/login"><ArrowLeft size={15} /> Volver al acceso</Link>}
    >
      {sent ? (
        <div className="success-panel">
          <Send size={32} />
          <p>Enviamos un enlace de recuperación a <strong>{email.trim()}</strong>. Ábrelo desde tu correo para elegir una nueva contraseña.</p>
          <Alert kind="info">Si no aparece, revisa tu carpeta de spam.</Alert>
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {error ? <Alert>{error}</Alert> : null}
          <Field label="Correo electrónico" htmlFor="recoveryEmail" error={error && error.includes('correo') ? error : undefined}>
            <input
              id="recoveryEmail"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <button className="button button--primary button--full" type="submit" disabled={submitting}>
            {submitting ? 'Enviando…' : <>Enviar enlace <Send size={16} /></>}
          </button>
        </form>
      )}
    </AuthShell>
  )
}
