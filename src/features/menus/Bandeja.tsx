import { useEffect, useState, type ReactNode } from 'react'
import { FECHAR } from './icones'

interface Props {
  titulo: string
  children: ReactNode
  /** Botões do rodapé (Cancelar · Confirmar…). */
  acoes?: ReactNode
  onFechar: () => void
  /** Classe extra no painel (ex.: `larga`). */
  className?: string
}

/** Painel centralizado sobre o véu (`.op-tray` do design system): confirmações e resumos dos menus. */
export function Bandeja({ titulo, children, acoes, onFechar, className }: Props) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setOn(true))
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onFechar()
    window.addEventListener('keydown', tecla)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', tecla)
    }
  }, [onFechar])
  return (
    <div className={`op-tray${className ? ` ${className}` : ''}${on ? ' on' : ''}`} role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="cab">
        <h3>{titulo}</h3>
        <button className="op-fechar" aria-label="Fechar" onClick={onFechar}>
          {FECHAR}
        </button>
      </div>
      <div className="corpo">{children}</div>
      {acoes && <div className="acoes">{acoes}</div>}
    </div>
  )
}
