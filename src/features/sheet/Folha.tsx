import { useEffect, type ReactNode } from 'react'
import { toqueFora } from '@/lib/toqueFora'

interface Props {
  rotulo: string
  className?: string
  onFechar: () => void
  children: ReactNode
}

/** Folha sobre a ficha (`elevacao`), com fundo que fecha ao toque e o botão quadrado de fechar dos popups. */
export function Folha({ rotulo, className = '', onFechar, children }: Props) {

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onFechar])

  return (
    <div className="op-folha-fundo" {...toqueFora(onFechar)}>
      <div className={`op-folha ${className}`} role="dialog" aria-modal="true" aria-label={rotulo}>
        <button className="op-fechar fechar" aria-label="Fechar" onClick={onFechar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        {children}
      </div>
    </div>
  )
}
