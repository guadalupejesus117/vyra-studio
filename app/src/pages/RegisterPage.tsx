import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { AuthShell } from '../components/AuthShell'
import { Alert, Field, PasswordField } from '../components/Common'
import { useAuth } from '../context/AuthContext'
import { resendVerification, signUp } from '../lib/auth'
import { validateRegistration, type FieldErrors } from '../lib/validation'

export function RegisterPage() {
  const { session, loading: authLoading } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  })
  const [errors, setErrors] = useState<FieldErrors>({})
  const [generalError, setGeneralError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [createdEmail, setCreatedEmail] = useState<string | null>(null)
  const [resent, setResent] = useState(false)

  if (!authLoading && session && !createdEmail) return <Navigate to="/inicio" replace />

  function update(key: keyof typeof form, value: string | boolean) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setGeneralError('')
    const nextErrors = validateRegistration(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    setSubmitting(true)
    try {
      const { requiresVerification } = await signUp(form)
      if (requiresVerification) setCreatedEmail(form.email.trim())
      else navigate('/onboarding', { replace: true })
    } catch (caught) {
      setGeneralError(caught instanceof Error ? caught.message : 'No pudimos crear tu cuenta.')
    } finally {
      setSubmitting(false)
    }
  }

  if (createdEmail) {
    return (
      <AuthShell
        eyebrow="ÚLTIMO PASO"
        title="Confirma tu correo"
        subtitle="Te enviamos un enlace de verificación."
        footer={<Link to="/login">Volver al acceso</Link>}
      >
        <div className="success-panel">
          <CheckCircle2 size={34} />
          <p>Revisa <strong>{createdEmail}</strong> y abre el enlace de confirmación para activar tu cuenta.</p>
          {resent ? <Alert kind="success">Correo reenviado correctamente.</Alert> : null}
          <button
            type="button"
            className="button button--ghost button--full"
            onClick={async () => {
              try {
                await resendVerification(createdEmail)
                setResent(true)
              } catch (caught) {
                setGeneralError(caught instanceof Error ? caught.message : 'No pudimos reenviar el correo.')
              }
            }}
          >
            Reenviar correo
          </button>
          {generalError ? <Alert>{generalError}</Alert> : null}
        </div>
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="CREAR CUENTA"
      title="Empieza tu espacio"
      subtitle="Solo para creadoras. Privado desde el primer día."
      footer={<>¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link></>}
    >
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {generalError ? <Alert>{generalError}</Alert> : null}
        <div className="form-grid">
          <Field label="Nombre" htmlFor="firstName" error={errors.firstName}>
            <input id="firstName" autoComplete="given-name" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} placeholder="Tu nombre" />
          </Field>
          <Field label="Apellido" htmlFor="lastName" error={errors.lastName}>
            <input id="lastName" autoComplete="family-name" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} placeholder="Tu apellido" />
          </Field>
        </div>
        <Field label="Correo electrónico" htmlFor="registerEmail" error={errors.email}>
          <input id="registerEmail" type="email" autoComplete="email" value={form.email} onChange={(e) => update('email', e.target.value)} placeholder="tu@correo.com" />
        </Field>
        <Field label="Contraseña" htmlFor="registerPassword" error={errors.password} hint="Mínimo 10 caracteres, con mayúscula, minúscula, número y símbolo.">
          <PasswordField id="registerPassword" autoComplete="new-password" value={form.password} onChange={(v) => update('password', v)} />
        </Field>
        <Field label="Confirmar contraseña" htmlFor="confirmPassword" error={errors.confirmPassword}>
          <PasswordField id="confirmPassword" autoComplete="new-password" value={form.confirmPassword} onChange={(v) => update('confirmPassword', v)} />
        </Field>
        <div className="terms">
          <label className="checkbox">
            <input type="checkbox" checked={form.acceptedTerms} onChange={(e) => update('acceptedTerms', e.target.checked)} />
            <span>Acepto los términos y la política de privacidad de VYRA.</span>
          </label>
          {errors.acceptedTerms ? <span className="field__error">{errors.acceptedTerms}</span> : null}
        </div>
        <button className="button button--primary button--full" type="submit" disabled={submitting}>
          {submitting ? 'Creando cuenta…' : <>Crear mi cuenta <ArrowRight size={17} /></>}
        </button>
      </form>
    </AuthShell>
  )
}
