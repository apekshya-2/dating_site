import { BottomNav } from './BottomNav'

export function AppShell({
  children,
  nav = true,
}: {
  children: React.ReactNode
  nav?: boolean
}) {
  return (
    <div className="relative min-h-svh overflow-x-hidden">
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(244,63,94,0.22),transparent)]" />
      <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_60%_40%_at_100%_50%,rgba(139,92,246,0.12),transparent)]" />
      <div
        className={`relative mx-auto min-h-svh max-w-lg px-4 pt-[max(1rem,env(safe-area-inset-top))] ${nav ? 'pb-24' : 'pb-6'}`}
      >
        {children}
      </div>
      {nav ? <BottomNav /> : null}
    </div>
  )
}

