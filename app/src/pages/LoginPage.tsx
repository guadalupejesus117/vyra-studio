import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, LockKeyhole, Mail } from 'lucide-react'
import { AuthShell } from '../components/AuthShell'
import { Alert, Field, PasswordField } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { signIn } from '../lib/auth'
import { validateEmail } from '../lib/validation'

export function LoginPage() {
  const { session, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (!loading && session) return <Navigate to="/inicio" replace />

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError('')
    const emailError = validateEmail(email)
    if (emailError) return setError(emailError)
    if (!password) return setError('Escribe tu contraseña.')
    setSubmitting(true)
    try {
      await signIn(email, password, remember)
      const from = (location.state as { from?: string } | null)?.from
      navigate(from && from !== '/login' ? from : '/inicio', { replace: true })
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No pudimos iniciar sesión.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthShell
      eyebrow="ACCESO PRIVADO"
      title="Bienvenida de nuevo"
      subtitle="Entra a tu espacio de creadora."
      footer={
        <>
          ¿Aún no tienes cuenta? <Link to="/register">Crear una cuenta</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error ? <Alert>{error}</Alert> : null}
        <Field label="Correo electrónico" htmlFor="email" error={error && error.includes('correo') ? error : undefined}>
          <div className="input-with-icon">
            <Mail size={17} aria-hidden="true" />
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="tu@correo.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        </Field>
        <Field label="Contraseña" htmlFor="password">
          <PasswordField id="password" value={password} onChange={setPassword} />
        </Field>
        <div className="form-row">
          <label className="checkbox">
            <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            <span>Recordar mi sesión</span>
          </label>
          <Link to="/forgot-password" className="text-link">¿Olvidaste tu contraseña?</Link>
        </div>
        <button className="button button--primary button--full" type="submit" disabled={submitting}>
          {submitting ? 'Entrando…' : <>Entrar a VYRA <ArrowRight size={17} /></>}
        </button>
        <p className="form-note"><LockKeyhole size={14} /> Tu acceso es privado y está protegido.</p>
      </form>
    </AuthShell>
  )
}
