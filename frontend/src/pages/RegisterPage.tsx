import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../lib/apiErrors'

export function RegisterPage() {
  const { register, user, loading } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && user) {
      navigate('/discover', { replace: true })
    }
  }, [loading, user, navigate])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password !== passwordConfirmation) {
      setError('Passwords do not match.')
      return
    }
    setSubmitting(true)
    try {
      await register(name, email, password, passwordConfirmation)
      navigate('/discover', { replace: true })
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Something went wrong. Is the API running?'),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center px-4 py-12">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(244,63,94,0.25),transparent)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_40%_at_0%_100%,rgba(139,92,246,0.12),transparent)]" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="bg-gradient-to-r from-rose-200 via-white to-amber-100 bg-clip-text text-4xl font-bold tracking-tight text-transparent">
            Join Register
          </h1>
          <p className="mt-2 text-slate-400">Create your account in seconds</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-rose-900/20 backdrop-blur-xl">
          <form className="space-y-4" onSubmit={(e) => void handleSubmit(e)}>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Name
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3.5 text-white outline-none transition focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Email
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3.5 text-white outline-none transition focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Password (min 8 characters)
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3.5 text-white outline-none transition focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20"
                type="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Confirm password
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3.5 text-white outline-none transition focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20"
                type="password"
                autoComplete="new-password"
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                required
                minLength={8}
              />
            </div>
            {error ? (
              <p className="rounded-xl bg-rose-950/60 px-3 py-2 text-sm text-rose-200">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Creating…' : 'Sign up'}
            </button>
          </form>
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          Already on Register?
          <Link
            to="/login"
            className="font-medium text-rose-400 hover:text-rose-300"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
