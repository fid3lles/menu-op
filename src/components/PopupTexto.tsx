import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { toqueFora } from '@/lib/toqueFora'

interface Props {
  titulo: string
  /** Linha pequena sob o título (ex.: "NEX 40% · Aprendido"). */
  subtitulo?: string
  children: ReactNode
  onFechar: () => void
}

/**
 * Popup centralizado para ler um texto inteiro (ex.: a descrição de um poder que não coube no
 * card). Fechar, Esc ou tocar fora fecham só o popup; o texto rola se for maior que a tela.
 */
export function PopupTexto({ titulo, subtitulo, children, onFechar }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onFechar()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onFechar])

  return createPortal(
    <div className="op-confirma-veu" {...toqueFora(onFechar)}>
      <div className="op-confirma-pop op-texto-pop" role="dialog" aria-modal="true" aria-labelledby="op-texto-titulo">
        <h2 id="op-texto-titulo">{titulo}</h2>
        {subtitulo && <span className="sub">{subtitulo}</span>}
        <div className="texto">{children}</div>
        <div className="botoes">
          <button className="op-btn2" onClick={onFechar}>
            Fechar
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
