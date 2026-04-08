import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { SwipeCard } from '../components/swipe/SwipeCard'
import api from '../lib/api'
import { getApiErrorMessage } from '../lib/apiErrors'
import type { MatchSuggestion } from '../types/matches'

function BackCard({
  suggestion,
  className,
}: {
  suggestion: MatchSuggestion
  className?: string
}) {
  const p = suggestion.preview
  return (
    <div
      className={`pointer-events-none absolute left-1/2 top-0 aspect-[3/4] w-full max-w-sm -translate-x-1/2 overflow-hidden rounded-3xl ring-1 ring-white/10 ${className ?? ''}`}
    >
      {p.avatar_url ? (
        <img
          src={p.avatar_url}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-slate-800 text-5xl font-semibold text-white/50">
          {suggestion.name.slice(0, 1)}
        </div>
      )}
    </div>
  )
}

export function DiscoverPage() {
  const [deck, setDeck] = useState<MatchSuggestion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const { data } = await api.get<{ suggestions: MatchSuggestion[] }>(
        '/matches',
      )
      setDeck(data.suggestions)
    } catch {
      setError('Could not load people near you.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const current = deck[0]

  const pass = useCallback(() => {
    setDeck((d) => d.slice(1))
  }, [])

  const like = useCallback(async (userId: number) => {
    try {
      await api.post('/conversations', { user_id: userId })
      setToast("You're connected — say hi in Chat!")
      window.setTimeout(() => setToast(null), 3200)
    } catch (err) {
      setToast(getApiErrorMessage(err, 'Could not start chat.'))
      window.setTimeout(() => setToast(null), 3200)
      return
    }
    setDeck((d) => d.slice(1))
  }, [])

  return (
    <AppShell>
      <header className="mb-6 pt-4 text-center">
        <h1 className="bg-gradient-to-r from-rose-200 to-amber-100 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
          Discover
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Swipe right to connect ·{' '}
          <Link
            to="/matches"
            className="text-rose-400 underline-offset-2 hover:underline"
          >
            List view
          </Link>
        </p>
      </header>

      {toast ? (
        <div className="mb-4 rounded-2xl bg-white/10 px-4 py-3 text-center text-sm text-white backdrop-blur-md">
          {toast}
        </div>
      ) : null}

      {loading ? (
        <div className="flex flex-col items-center py-20">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-400 border-t-transparent" />
          <p className="mt-4 text-slate-400">Finding great people…</p>
        </div>
      ) : null}

      {error ? (
        <p className="rounded-2xl bg-rose-950/50 px-4 py-3 text-center text-rose-200">
          {error}
        </p>
      ) : null}

      {!loading && !error && deck.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-sm">
          <p className="text-lg font-medium text-white">
            You&apos;re all caught up
          </p>
          <p className="mt-2 text-sm text-slate-400">
            Add interests on your profile for new matches, or check back later.
          </p>
          <Link
            to="/profile"
            className="mt-6 inline-block rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-500/25 transition hover:brightness-110"
          >
            Edit profile
          </Link>
        </div>
      ) : null}

      {current ? (
        <>
          <div className="relative mx-auto min-h-[460px] w-full max-w-sm">
            {deck[2] ? (
              <BackCard
                suggestion={deck[2]}
                className="z-0 scale-[0.88] opacity-40"
              />
            ) : null}
            {deck[1] ? (
              <BackCard
                suggestion={deck[1]}
                className="z-[1] scale-[0.94] opacity-60"
              />
            ) : null}
            <div className="relative z-[2] mx-auto flex w-full max-w-sm justify-center">
              <SwipeCard
                key={current.user_id}
                suggestion={current}
                onSwipeLeft={pass}
                onSwipeRight={() => void like(current.user_id)}
              />
            </div>
          </div>

          <div className="mt-8 flex items-center justify-center gap-10 pb-2">
            <button
              type="button"
              onClick={pass}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-800 text-2xl text-rose-400 shadow-lg ring-1 ring-white/10 transition hover:scale-105 active:scale-95"
              aria-label="Pass"
            >
              ✕
            </button>
            <button
              type="button"
              onClick={() => void like(current.user_id)}
              className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-3xl text-white shadow-xl shadow-rose-500/40 transition hover:scale-105 active:scale-95"
              aria-label="Like"
            >
              ♥
            </button>
          </div>
        </>
      ) : null}
    </AppShell>
  )
}
