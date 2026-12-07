import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, MailCheck } from 'lucide-react'
import { AuthShell } from '../components/AuthShell'
import { Alert, Field, Loader } from '../components/Common'
import { resendVerification, verifyEmail } from '../lib/auth'

export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const tokenHash = params.get('token_hash')
  const type = params.get('type') === 'recovery' ? 'recovery' : 'email'
  const [status, setStatus] = useState<'loading' | 'done' | 'error' | 'pending'>(
    tokenHash ? 'loading' : 'pending',
  )
  const [error, setError] = useState('')
  const [email, setEmail] = useState('')
  const started = useRef(false)

  useEffect(() => {
    if (!tokenHash || started.current) return
    started.current = true
    void verifyEmail(tokenHash, type)
      .then(() => setStatus('done'))
      .catch((caught) => {
        setError(caught instanceof Error ? caught.message : 'No pudimos verificar tu correo.')
        setStatus('error')
      })
  }, [tokenHash, type])

  return (
    <AuthShell
      eyebrow="VERIFICACIÓN"
      title="Verificación de correo"
      subtitle="Confirmamos que este correo es tuyo."
      footer={<Link to="/login">Ir al acceso</Link>}
    >
      {status === 'loading' ? <Loader label="Verificando tu correo…" /> : null}

      {status === 'done' ? (
        <div className="success-panel">
          <CheckCircle2 size={34} />
          <p>Tu correo quedó verificado. Ya puedes entrar a tu espacio.</p>
          <Link className="button button--primary button--full" to="/login">Iniciar sesión</Link>
        </div>
      ) : null}

      {status === 'error' ? (
        <div className="success-panel">
          <Alert>{error}</Alert>
          <Link className="button button--ghost button--full" to="/login">Solicitar un enlace nuevo</Link>
        </div>
      ) : null}

      {status === 'pending' ? (
        <div className="success-panel">
          <MailCheck size={34} />
          <p>Abre el enlace que enviamos a tu correo para completar la verificación.</p>
          <form
            className="auth-form"
            onSubmit={async (event) => {
              event.preventDefault()
              try {
                await resendVerification(email)
                setError('')
              } catch (caught) {
                setError(caught instanceof Error ? caught.message : 'No pudimos reenviar el correo.')
              }
            }}
          >
            <Field label="Reenviar a otro correo" htmlFor="verifyEmail">
              <input id="verifyEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" required />
            </Field>
            <button className="button button--ghost button--full" type="submit">Reenviar verificación</button>
            {error ? <Alert>{error}</Alert> : null}
          </form>
        </div>
      ) : null}
    </AuthShell>
  )
}
