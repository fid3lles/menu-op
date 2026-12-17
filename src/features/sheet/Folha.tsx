import { useEffect, type ReactNode } from 'react'
import { toqueFora } from '@/lib/toqueFora'

interface Props {
  rotulo: string
  className?: string
  onFechar: () => void
  children: ReactNode
}

/** Folha sobre a ficha (`elevacao`), com fundo que fecha ao toque e botão de fechar ≥ 44px. */
export function Folha({ rotulo, className = '', onFechar, children }: Props) {

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onFechar])

  return (
    <div className="op-folha-fundo" {...toqueFora(onFechar)}>
      <div className={`op-folha ${className}`} role="dialog" aria-modal="true" aria-label={rotulo}>
        <button className="fechar" aria-label="Fechar" onClick={onFechar}>
          ×
        </button>
        {children}
      </div>
    </div>
  )
}
