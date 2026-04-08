import { useCallback, useRef, useState } from 'react'
import type { MatchSuggestion } from '../../types/matches'

const THRESHOLD = 110

type Props = {
  suggestion: MatchSuggestion
  onSwipeLeft: () => void
  onSwipeRight: () => void
}

export function SwipeCard({ suggestion, onSwipeLeft, onSwipeRight }: Props) {
  const cardRef = useRef<HTMLDivElement>(null)
  const startX = useRef(0)
  const dragActive = useRef(false)
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [exit, setExit] = useState<'left' | 'right' | null>(null)

  const finish = useCallback(
    (dir: 'left' | 'right' | null) => {
      dragActive.current = false
      if (dir === 'right') {
        setExit('right')
        setOffset(500)
        window.setTimeout(() => onSwipeRight(), 220)
      } else if (dir === 'left') {
        setExit('left')
        setOffset(-500)
        window.setTimeout(() => onSwipeLeft(), 220)
      } else {
        setOffset(0)
      }
      dragActive.current = false
      setDragging(false)
    },
    [onSwipeLeft, onSwipeRight],
  )

  const onPointerDown = (e: React.PointerEvent) => {
    if (exit) {
      return
    }
    dragActive.current = true
    setDragging(true)
    startX.current = e.clientX
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragActive.current || exit) {
      return
    }
    setOffset(e.clientX - startX.current)
  }

  const onPointerUp = (e: React.PointerEvent) => {
    if (!dragActive.current || exit) {
      return
    }
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
    const x = e.clientX - startX.current
    if (x > THRESHOLD) {
      finish('right')
    } else if (x < -THRESHOLD) {
      finish('left')
    } else {
      finish(null)
    }
  }

  const { preview: p } = suggestion
  const rotate = exit ? (exit === 'right' ? 18 : -18) : offset * 0.06
  const likeOpacity = Math.min(1, Math.max(0, offset / THRESHOLD))
  const nopeOpacity = Math.min(1, Math.max(0, -offset / THRESHOLD))

  return (
    <div
      ref={cardRef}
      className={`relative aspect-[3/4] w-full max-w-sm touch-none select-none rounded-3xl shadow-2xl shadow-rose-900/20 ring-1 ring-white/10 ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      style={{
        transform: `translateX(${offset}px) rotate(${rotate}deg)`,
        transition: dragging
          ? 'none'
          : exit
            ? 'transform 0.22s ease-out'
            : 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <div className="absolute inset-0 overflow-hidden rounded-3xl bg-slate-800">
        {p.avatar_url ? (
          <img
            src={p.avatar_url}
            alt=""
            className="h-full w-full object-cover"
            draggable={false}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-rose-600/40 to-violet-700/40 text-7xl font-semibold text-white/90">
            {suggestion.name.slice(0, 1)}
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
      </div>

      <div
        className="pointer-events-none absolute left-6 top-6 rounded-lg border-4 border-emerald-400 px-3 py-1 text-2xl font-bold tracking-wider text-emerald-400 opacity-0"
        style={{ opacity: likeOpacity * 0.95 }}
      >
        LIKE
      </div>
      <div
        className="pointer-events-none absolute right-6 top-6 rounded-lg border-4 border-rose-500 px-3 py-1 text-2xl font-bold tracking-wider text-rose-400 opacity-0"
        style={{ opacity: nopeOpacity * 0.95 }}
      >
        NOPE
      </div>

      <div className="absolute bottom-0 left-0 right-0 p-6 text-left">
        <div className="mb-1 flex items-baseline gap-2">
          <h2 className="text-2xl font-bold text-white drop-shadow-md">
            {suggestion.name}
          </h2>
          {p.age != null ? (
            <span className="text-lg text-white/85">{p.age}</span>
          ) : null}
        </div>
        <p className="mb-2 text-sm font-medium text-rose-200/90">
          {suggestion.match_percent}% match
          {p.city || p.country
            ? ` · ${[p.city, p.country].filter(Boolean).join(', ')}`
            : null}
        </p>
        {p.bio_excerpt ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-white/85">
            {p.bio_excerpt}
          </p>
        ) : null}
        {suggestion.shared_interests.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {suggestion.shared_interests.map((t) => (
              <span
                key={t.key}
                className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium capitalize text-white/95 backdrop-blur-sm"
              >
                {t.key}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  )
}
