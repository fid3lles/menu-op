import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { toqueFora } from '@/lib/toqueFora'

interface Props {
  titulo: string
  children: ReactNode
  /** Texto do botão de confirmar (padrão: "Remover"). */
  confirmar?: string
  /** Texto do botão de cancelar (padrão: "Cancelar"). */
  cancelar?: string
  /** Confirmar fica desabilitado (ex.: até digitar o nome da ficha). */
  bloqueado?: boolean
  /** Conteúdo abaixo do texto (ex.: campo para digitar o nome). */
  extra?: ReactNode
  onConfirmar: () => void
  onCancelar: () => void
}

/**
 * Popup de confirmação centralizado na tela (ex.: remover item ou ritual). Cancelar, Esc ou tocar
 * fora fecham só o popup; a camada de trás continua aberta.
 */
export function PopupConfirma({ titulo, children, confirmar = 'Remover', cancelar = 'Cancelar', bloqueado, extra, onConfirmar, onCancelar }: Props) {
  return createPortal(
    <div
      className="op-confirma-veu"
      {...toqueFora(onCancelar)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.stopPropagation()
        onCancelar()
      }}
    >
      <div className="op-confirma-pop" role="alertdialog" aria-modal="true" aria-labelledby="op-confirma-titulo">
        <h2 id="op-confirma-titulo">{titulo}</h2>
        <p>{children}</p>
        {extra}
        <div className="botoes">
          <button className="op-btn2" onClick={onCancelar}>
            {cancelar}
          </button>
          <button className="op-btn2 perigo cheio" disabled={bloqueado} onClick={onConfirmar}>
            {confirmar}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
