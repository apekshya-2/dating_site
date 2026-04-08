import axios from 'axios'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { AppShell } from '../../components/layout/AppShell'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'
import type { ConversationSummary } from '../../types/chat'

const POLL_MS = 5000

export function ChatLayout() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState<ConversationSummary[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)
  const [newUserId, setNewUserId] = useState('')
  const [starting, setStarting] = useState(false)
  const [startError, setStartError] = useState<string | null>(null)

  const fetchConversations = useCallback(async () => {
    try {
      const { data } = await api.get<{ conversations: ConversationSummary[] }>(
        '/conversations',
      )
      setConversations(data.conversations)
      setLoadError(null)
    } catch {
      setLoadError('Could not load conversations.')
    }
  }, [])

  useEffect(() => {
    void fetchConversations()
    const t = window.setInterval(() => void fetchConversations(), POLL_MS)
    return () => window.clearInterval(t)
  }, [fetchConversations])

  async function startConversation(e: FormEvent) {
    e.preventDefault()
    setStartError(null)
    const id = Number.parseInt(newUserId.trim(), 10)
    if (!Number.isFinite(id) || id < 1) {
      setStartError('Enter a valid user ID.')
      return
    }
    if (user && id === user.id) {
      setStartError("That's your own ID.")
      return
    }
    setStarting(true)
    try {
      const { data } = await api.post<{ conversation: { id: number } }>(
        '/conversations',
        { user_id: id },
      )
      setNewUserId('')
      navigate(`/chat/${data.conversation.id}`)
      void fetchConversations()
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 422) {
        setStartError('Invalid user.')
      } else {
        setStartError('Could not start chat.')
      }
    } finally {
      setStarting(false)
    }
  }

  return (
    <AppShell>
      <header className="pt-2 text-center md:text-left">
        <h1 className="bg-gradient-to-r from-rose-200 to-amber-100 bg-clip-text text-2xl font-bold text-transparent md:text-3xl">
          Messages
        </h1>
        <p className="mt-1 text-xs text-slate-500">Chats update every few seconds</p>
      </header>

      <div className="mt-4 flex min-h-[min(70vh,560px)] flex-col gap-4 md:flex-row md:gap-3">
        <aside className="flex max-h-[40vh] w-full flex-col rounded-3xl border border-white/10 bg-slate-900/50 md:max-h-none md:w-48 md:shrink-0 lg:w-56">
          <form
            className="shrink-0 space-y-2 border-b border-white/10 p-3"
            onSubmit={(e) => void startConversation(e)}
          >
            <label className="block text-[10px] font-medium uppercase tracking-wide text-slate-500">
              New · User ID
            </label>
            <div className="flex gap-2">
              <input
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-slate-950/80 px-2 py-2 text-sm text-white outline-none focus:border-rose-500/40"
                inputMode="numeric"
                value={newUserId}
                onChange={(e) => setNewUserId(e.target.value)}
                placeholder="#"
              />
              <button
                type="submit"
                disabled={starting}
                className="rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
              >
                {starting ? '…' : 'Go'}
              </button>
            </div>
            {startError ? (
              <p className="text-[11px] text-rose-300">{startError}</p>
            ) : null}
          </form>
          {loadError ? (
            <p className="p-3 text-[11px] text-rose-300">{loadError}</p>
          ) : null}
          <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto overflow-x-hidden p-2">
            {conversations.map((c) => (
              <li key={c.id}>
                <NavLink
                  to={`/chat/${c.id}`}
                  className={({ isActive }) =>
                    `block rounded-2xl px-3 py-2.5 text-left transition ${isActive ? 'bg-rose-500/20 text-white' : 'text-slate-300 hover:bg-white/5'}`
                  }
                >
                  <span className="block truncate text-sm font-medium">
                    {c.other_user.name}
                  </span>
                  {c.last_message ? (
                    <span className="mt-0.5 block truncate text-[11px] text-slate-500">
                      {c.last_message.body.slice(0, 42)}
                      {c.last_message.body.length > 42 ? '…' : ''}
                    </span>
                  ) : (
                    <span className="mt-0.5 block text-[11px] italic text-slate-600">
                      No messages yet
                    </span>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </aside>

        <section className="flex min-h-[320px] flex-1 flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-900/30">
          <Outlet />
        </section>
      </div>
    </AppShell>
  )
}
