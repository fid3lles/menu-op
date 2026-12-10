import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  titulo: string
  children: ReactNode
  /** Texto do botão de confirmar (padrão: "Remover"). */
  confirmar?: string
  onConfirmar: () => void
  onCancelar: () => void
}

/**
 * Popup de confirmação centralizado na tela (ex.: remover item ou ritual). Cancelar, Esc ou tocar
 * fora fecham só o popup; a camada de trás continua aberta.
 */
export function PopupConfirma({ titulo, children, confirmar = 'Remover', onConfirmar, onCancelar }: Props) {
  return createPortal(
    <div
      className="op-confirma-veu"
      onPointerDown={(e) => e.target === e.currentTarget && onCancelar()}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.stopPropagation()
        onCancelar()
      }}
    >
      <div className="op-confirma-pop" role="alertdialog" aria-modal="true" aria-labelledby="op-confirma-titulo">
        <h2 id="op-confirma-titulo">{titulo}</h2>
        <p>{children}</p>
        <div className="botoes">
          <button className="op-btn2" onClick={onCancelar} autoFocus>
            Cancelar
          </button>
          <button className="op-btn2 perigo cheio" onClick={onConfirmar}>
            {confirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
