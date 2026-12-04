import { useEffect, useRef, type ReactNode } from 'react'

interface Props {
  rotulo: string
  className?: string
  onFechar: () => void
  children: ReactNode
}

/** Folha sobre a ficha (`elevacao`), com fundo que fecha ao toque e botão de fechar ≥ 44px. */
export function Folha({ rotulo, className = '', onFechar, children }: Props) {
  const fechar = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    fechar.current?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onFechar])

  return (
    <div className="op-folha-fundo" onPointerDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className={`op-folha ${className}`} role="dialog" aria-modal="true" aria-label={rotulo}>
        <button ref={fechar} className="fechar" aria-label="Fechar" onClick={onFechar}>
          ×
        </button>
        {children}
      </div>
    </div>
  )
}
