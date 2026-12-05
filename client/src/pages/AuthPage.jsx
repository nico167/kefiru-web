import { useState } from 'react'
import { ArrowRight, Leaf } from 'lucide-react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../useAuth'

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register'
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const redirectTo = searchParams.get('redirect') === '/checkout' ? '/checkout' : '/'
  const switchPath = isRegister ? '/login' : '/registro'

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (isRegister) {
        await register(name.trim(), email.trim(), password)
      } else {
        await login(email.trim(), password)
      }
      navigate(redirectTo, { replace: true })
    } catch (submitError) {
      console.error(`No se pudo ${isRegister ? 'registrar' : 'iniciar sesión'}.`, submitError)
      setError(submitError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside className="auth-story">
          <span className="auth-brand-mark"><Leaf size={21} /></span>
          <p className="eyebrow eyebrow-light mt-7"><span /> PEQUEÑAS GOMITAS, UNA IDEA VIVA</p>
          <h1 className="mt-4 font-display text-4xl leading-tight tracking-[-.05em] text-white sm:text-5xl">
            {isRegister ? 'Empieza algo bueno.' : 'Qué bueno verte.'}
          </h1>
          <p className="mt-4 max-w-sm leading-7 text-white/70">
            {isRegister
              ? 'Crea tu cuenta para guardar tus datos y continuar con tu compra.'
              : 'Ingresa a tu cuenta para continuar con tus sabores favoritos.'}
          </p>
          <div className="auth-story-fruit" aria-hidden="true">🥭 <span>🍓</span></div>
          <p className="relative mt-auto pt-12 text-xs text-white/55">Kéfir de agua · pulpa de fruta real · cultivos vivos</p>
        </aside>

        <section className="auth-form-panel">
          <Link className="auth-back-link" to="/"><ArrowRight className="rotate-180" size={16} /> Volver al inicio</Link>
          <div className="mx-auto w-full max-w-[390px]">
            <p className="text-xs font-bold uppercase tracking-[.15em] text-forest">
              {isRegister ? 'ÚNETE A KÉFIRÚ' : 'TU CUENTA KÉFIRÚ'}
            </p>
            <h2 className="mt-3 font-display text-3xl tracking-[-.05em] text-forest-dark">
              {isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
            </h2>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              {isRegister ? 'Solo te tomará un momento.' : 'Ingresa tus datos para continuar.'}
            </p>

            <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
              {isRegister && (
                <label className="form-field">
                  <span>Nombre completo</span>
                  <input
                    autoComplete="name"
                    maxLength={100}
                    onChange={(event) => setName(event.target.value)}
                    required
                    value={name}
                  />
                </label>
              )}
              <label className="form-field">
                <span>Correo electrónico</span>
                <input
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label className="form-field">
                <span>Contraseña</span>
                <input
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </label>
              {error && <p className="form-error" role="alert">{error}</p>}
              <button className="button-primary w-full" disabled={submitting} type="submit">
                {submitting
                  ? 'Un momento…'
                  : isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
                {!submitting && <ArrowRight size={17} />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-stone-500">
              {isRegister ? '¿Ya tienes una cuenta?' : '¿Aún no tienes cuenta?'}{' '}
              <Link
                className="font-bold text-forest hover:text-forest-dark"
                to={`${switchPath}${redirectTo === '/checkout' ? '?redirect=/checkout' : ''}`}
              >
                {isRegister ? 'Inicia sesión' : 'Regístrate'}
              </Link>
            </p>
            <p className="mt-6 text-center text-[11px] leading-5 text-stone-400">
              KÉFIRÚ comunica sus ingredientes y cultivos vivos con claridad, sin promesas médicas.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
