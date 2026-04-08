import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useAuth } from '../context/AuthContext'

export function DashboardPage() {
  const { user, logout } = useAuth()

  return (
    <AppShell>
      <div className="pb-6 pt-4">
        <p className="text-center text-sm text-rose-300/90">Welcome back</p>
        <h1 className="mt-1 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-center text-3xl font-bold text-transparent">
          {user?.name ?? 'Friend'}
        </h1>
        <p className="mt-2 text-center text-sm text-slate-500">{user?.email}</p>
      </div>

      <div className="grid gap-4">
        <Link
          to="/discover"
          className="group rounded-3xl border border-rose-500/30 bg-gradient-to-br from-rose-500/20 to-pink-600/10 p-6 transition hover:border-rose-400/50 hover:from-rose-500/30"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-white">Discover</h2>
              <p className="mt-1 text-sm text-slate-300">
                Swipe through people picked for you
              </p>
            </div>
            <span className="text-3xl transition group-hover:scale-110">♥</span>
          </div>
        </Link>

        <Link
          to="/chat"
          className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-white/20 hover:bg-white/10"
        >
          <h2 className="text-lg font-semibold text-white">Messages</h2>
          <p className="mt-1 text-sm text-slate-400">
            Continue your conversations
          </p>
        </Link>

        <Link
          to="/profile"
          className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-white/20 hover:bg-white/10"
        >
          <h2 className="text-lg font-semibold text-white">Your profile</h2>
          <p className="mt-1 text-sm text-slate-400">Photo, bio & interests</p>
        </Link>
      </div>

      <button
        type="button"
        onClick={() => void logout()}
        className="mt-10 w-full rounded-2xl border border-white/10 py-3.5 text-sm font-medium text-slate-400 transition hover:border-white/20 hover:text-white"
      >
        Sign out
      </button>
    </AppShell>
  )
}
