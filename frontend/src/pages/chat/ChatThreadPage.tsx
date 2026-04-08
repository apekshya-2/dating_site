import axios from 'axios'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import api from '../../lib/api'
import type { ChatMessage } from '../../types/chat'

const POLL_MS = 3500

export function ChatThreadPage() {
  const { conversationId } = useParams()
  const { user } = useAuth()
  const id = conversationId ? Number.parseInt(conversationId, 10) : NaN
  const bottomRef = useRef<HTMLDivElement>(null)

  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [peerName, setPeerName] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [body, setBody] = useState('')
  const [sending, setSending] = useState(false)

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [])

  const loadMessages = useCallback(async () => {
    if (!Number.isFinite(id)) {
      return
    }
    try {
      const { data } = await api.get<{
        messages: ChatMessage[]
        next_before_id: number | null
      }>(`/conversations/${id}/messages`)
      setMessages(data.messages)
      setError(null)
    } catch {
      setError('Cannot load this conversation.')
    }
  }, [id])

  const loadPeer = useCallback(async () => {
    if (!Number.isFinite(id)) {
      return
    }
    try {
      const { data } = await api.get<{
        conversation: { other_user: { name: string } }
      }>(`/conversations/${id}`)
      setPeerName(data.conversation.other_user.name)
    } catch {
      setPeerName(null)
    }
  }, [id])

  useEffect(() => {
    void loadPeer()
  }, [loadPeer])

  useEffect(() => {
    void loadMessages()
    if (!Number.isFinite(id)) {
      return undefined
    }
    const t = window.setInterval(() => void loadMessages(), POLL_MS)
    return () => window.clearInterval(t)
  }, [id, loadMessages])

  useLayoutEffect(() => {
    scrollToBottom()
  }, [messages, scrollToBottom])

  async function onSend(e: FormEvent) {
    e.preventDefault()
    const text = body.trim()
    if (!text || !Number.isFinite(id)) {
      return
    }
    setSending(true)
    try {
      const { data } = await api.post<{ message: ChatMessage }>(
        `/conversations/${id}/messages`,
        { body: text },
      )
      setBody('')
      setMessages((prev) => [...prev, data.message])
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 403) {
        setError('Not part of this conversation.')
      } else {
        setError('Message failed to send.')
      }
    } finally {
      setSending(false)
    }
  }

  if (!Number.isFinite(id)) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-8">
        <p className="text-rose-300">Invalid conversation.</p>
        <Link to="/chat" className="text-sm text-rose-400 hover:underline">
          Back to inbox
        </Link>
      </div>
    )
  }

  return (
    <div className="flex h-full min-h-[320px] flex-1 flex-col">
      <header className="shrink-0 border-b border-white/10 px-4 py-3">
        <Link
          to="/chat"
          className="text-xs font-medium text-rose-400 hover:text-rose-300"
        >
          ← Inbox
        </Link>
        <h2 className="mt-1 text-lg font-semibold text-white">
          {peerName ?? 'Chat'}
        </h2>
      </header>

      {error ? (
        <p className="shrink-0 bg-rose-950/40 px-4 py-2 text-center text-sm text-rose-200">
          {error}
        </p>
      ) : null}

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-4">
        {messages.map((m) => {
          const mine = user?.id === m.sender_id
          return (
            <div
              key={m.id}
              className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${
                  mine
                    ? 'rounded-br-md bg-gradient-to-br from-rose-600 to-pink-600 text-white shadow-lg shadow-rose-900/20'
                    : 'rounded-bl-md bg-white/10 text-slate-100 ring-1 ring-white/10'
                }`}
              >
                {!mine ? (
                  <span className="mb-1 block text-[10px] font-medium uppercase tracking-wide text-slate-500">
                    {m.sender_name}
                  </span>
                ) : null}
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
                  {m.body}
                </p>
                <time
                  className={`mt-1.5 block text-[10px] ${mine ? 'text-rose-100/80' : 'text-slate-500'}`}
                  dateTime={m.created_at}
                >
                  {new Date(m.created_at).toLocaleTimeString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </time>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form
        className="shrink-0 border-t border-white/10 p-3"
        onSubmit={(e) => void onSend(e)}
      >
        <div className="flex gap-2">
          <input
            className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-3 text-sm text-white placeholder:text-slate-600 outline-none focus:border-rose-500/40 focus:ring-2 focus:ring-rose-500/15"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Message…"
            maxLength={5000}
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={sending || !body.trim()}
            className="rounded-2xl bg-gradient-to-r from-rose-500 to-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-rose-500/20 disabled:opacity-45"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}
