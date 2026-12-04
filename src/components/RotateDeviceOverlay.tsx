import { useIsPortrait } from '@/lib/orientation'

export function RotateDeviceOverlay() {
  const isPortrait = useIsPortrait()
  if (!isPortrait) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-op-bg p-8 text-center">
      <svg viewBox="0 0 24 24" className="size-16 animate-pulse text-op-accent" fill="none" stroke="currentColor" strokeWidth={1.5}>
        <rect x="7" y="2" width="10" height="20" rx="2" />
        <path d="M11 18h2" />
      </svg>
      <p className="text-lg font-semibold">Gire o aparelho</p>
      <p className="text-sm text-neutral-400">O Menu OP funciona na orientação paisagem.</p>
    </div>
  )
}
