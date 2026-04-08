import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import api from '../lib/api'
import { getApiErrorMessage } from '../lib/apiErrors'
import type { MatchSuggestion } from '../types/matches'

export function MatchesPage() {
  const navigate = useNavigate()
  const [suggestions, setSuggestions] = useState<MatchSuggestion[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [startingId, setStartingId] = useState<number | null>(null)

  const load = useCallback(async () => {
    setError(null)
    try {
      const { data } = await api.get<{ suggestions: MatchSuggestion[] }>(
        '/matches',
      )
      setSuggestions(data.suggestions)
    } catch {
      setError('Could not load suggestions.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function openChat(userId: number) {
    setStartingId(userId)
    try {
      const { data } = await api.post<{ conversation: { id: number } }>(
        '/conversations',
        { user_id: userId },
      )
      navigate(`/chat/${data.conversation.id}`)
    } catch (err) {
      window.alert(getApiErrorMessage(err, 'Could not open conversation.'))
    } finally {
      setStartingId(null)
    }
  }

  return (
    <AppShell>
      <header className="pt-2 text-center">
        <h1 className="bg-gradient-to-r from-rose-200 to-amber-100 bg-clip-text text-3xl font-bold text-transparent">
          Match list
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Sorted by compatibility ·{' '}
          <Link to="/discover" className="text-rose-400 hover:underline">
            Swipe view
          </Link>
        </p>
      </header>

      {loading ? (
        <div className="flex flex-col items-center py-16">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-rose-400 border-t-transparent" />
        </div>
      ) : null}
      {error ? (
        <p className="mt-4 rounded-2xl bg-rose-950/50 py-3 text-center text-rose-200">
          {error}
        </p>
      ) : null}

      {!loading && !error && suggestions.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-8 text-center">
          <p className="font-medium text-white">No suggestions yet</p>
          <p className="mt-2 text-sm text-slate-400">
            Fill in interests on your profile, then try Discover.
          </p>
          <Link
            to="/profile"
            className="mt-6 inline-block rounded-2xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white"
          >
            Edit profile
          </Link>
        </div>
      ) : null}

      <ul className="mt-6 space-y-4 pb-4">
        {suggestions.map((s) => (
          <li
            key={s.user_id}
            className="flex gap-4 rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm"
          >
            <div className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-800">
              {s.preview.avatar_url ? (
                <img
                  src={s.preview.avatar_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-2xl font-semibold text-rose-300/80">
                  {s.name.slice(0, 1)}
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="truncate font-semibold text-white">{s.name}</h2>
                <span className="shrink-0 text-sm font-medium text-rose-400">
                  {s.match_percent}%
                </span>
              </div>
              {s.preview.bio_excerpt ? (
                <p className="mt-1 line-clamp-2 text-sm text-slate-400">
                  {s.preview.bio_excerpt}
                </p>
              ) : null}
              <button
                type="button"
                disabled={startingId === s.user_id}
                onClick={() => void openChat(s.user_id)}
                className="mt-3 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                {startingId === s.user_id ? 'Opening…' : 'Message'}
              </button>
            </div>
          </li>
        ))}
      </ul>
    </AppShell>
  )
}
