import { Link } from 'react-router-dom'

export function ChatIndexPage() {
  return (
    <div className="flex h-full min-h-[280px] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 rounded-full bg-white/5 p-4 text-3xl">💬</div>
      <p className="text-lg font-medium text-white">Pick a conversation</p>
      <p className="mt-2 max-w-xs text-sm text-slate-400">
        Select someone on the left or start a new chat with their user ID.
      </p>
      <Link
        to="/discover"
        className="mt-8 text-sm font-medium text-rose-400 hover:text-rose-300"
      >
        Discover people →
      </Link>
    </div>
  )
}
