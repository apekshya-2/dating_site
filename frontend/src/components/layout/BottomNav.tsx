import { NavLink } from 'react-router-dom'

function IconDiscover({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-6 w-6 ${active ? 'text-rose-400' : 'text-slate-500'}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
      />
    </svg>
  )
}

function IconChat({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-6 w-6 ${active ? 'text-rose-400' : 'text-slate-500'}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.765 9.765 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z"
      />
    </svg>
  )
}

function IconUser({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-6 w-6 ${active ? 'text-rose-400' : 'text-slate-500'}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
      />
    </svg>
  )
}

function IconHome({ active }: { active: boolean }) {
  return (
    <svg
      className={`h-6 w-6 ${active ? 'text-rose-400' : 'text-slate-500'}`}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.8}
      stroke="currentColor"
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25"
      />
    </svg>
  )
}

const linkClass =
  'flex flex-col items-center gap-1 rounded-2xl px-4 py-2 text-[11px] font-medium transition-colors duration-200 hover:bg-white/5'

export function BottomNav() {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-slate-950/85 px-2 pt-2 backdrop-blur-xl md:px-6"
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
      aria-label="Main navigation"
    >
      <div className="mx-auto flex max-w-lg items-center justify-around">
        <NavLink to="/" end className={linkClass}>
          {({ isActive }) => (
            <>
              <IconHome active={isActive} />
              <span className={isActive ? 'text-rose-300' : 'text-slate-500'}>
                Home
              </span>
            </>
          )}
        </NavLink>
        <NavLink to="/discover" className={linkClass}>
          {({ isActive }) => (
            <>
              <IconDiscover active={isActive} />
              <span className={isActive ? 'text-rose-300' : 'text-slate-500'}>
                Discover
              </span>
            </>
          )}
        </NavLink>
        <NavLink to="/chat" className={linkClass}>
          {({ isActive }) => (
            <>
              <IconChat active={isActive} />
              <span className={isActive ? 'text-rose-300' : 'text-slate-500'}>
                Chat
              </span>
            </>
          )}
        </NavLink>
        <NavLink to="/profile" className={linkClass}>
          {({ isActive }) => (
            <>
              <IconUser active={isActive} />
              <span className={isActive ? 'text-rose-300' : 'text-slate-500'}>
                Profile
              </span>
            </>
          )}
        </NavLink>
      </div>
    </nav>
  )
}
