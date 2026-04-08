import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getApiErrorMessage } from '../lib/apiErrors'

export function LoginPage() {
  const { login, user, loading } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const from = location.state?.from?.pathname

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // 🔁 already logged in → redirect
  // useEffect(() => {
  //   if (!loading && user) {
  //     if (user.role === "admin") {
  //       navigate("/admin", { replace: true })
  //     } else {
  //       navigate(from ?? '/discover', { replace: true })
  //     }
  //   }
  // }, [loading, user, navigate, from])

  async function handleSubmit(e) {
    e.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const loggedUser = await login(email, password)

// 🔥 FORCE ADMIN REDIRECT
if (loggedUser?.role === "admin") {
  navigate("/admin", { replace: true })
} else {
  navigate("/discover", { replace: true })
}

    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          'Something went wrong. Is the API running?',
        ),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-svh flex-col items-center justify-center px-4 py-12">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(244,63,94,0.25),transparent)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_50%_40%_at_100%_80%,rgba(139,92,246,0.15),transparent)]" />

      <div className="relative w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="bg-gradient-to-r from-rose-200 via-white to-amber-100 bg-clip-text text-4xl font-bold tracking-tight text-transparent">
            Login
          </h1>
          <p className="mt-2 text-slate-400">Sign in to continue</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-rose-900/20 backdrop-blur-xl">
          <form className="space-y-5" onSubmit={(e) => void handleSubmit(e)}>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Email
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3.5 text-white placeholder:text-slate-600 outline-none ring-0 transition focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-300">
                Password
              </label>
              <input
                className="w-full rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3.5 text-white placeholder:text-slate-600 outline-none transition focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/20"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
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
              className="w-full rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-rose-500/30 transition hover:brightness-110 disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>

        <p className="mt-8 text-center text-sm text-slate-500">
          No account?{' '}
          <Link
            to="/register"
            className="font-medium text-rose-400 hover:text-rose-300"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}