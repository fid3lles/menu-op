import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react'
import { ELEMENTOS, ROMANO, valoresDe } from '@/data/itens'
import type { ItemInventario } from '@/types/itens'
import { iconeDe } from './icones'

interface Props extends HTMLAttributes<HTMLLIElement> {
  item: ItemInventario
  selecionado: boolean
  arrastando?: boolean
  /** Conteúdo extra no fim da linha (botão "+" do catálogo). */
  fim?: ReactNode
  ref?: Ref<HTMLLIElement>
}

/**
 * Linha da lista (estilo das Perícias): ícone · nome · dano ou categoria · crítico · espaços.
 * Arma e item de dano mostram dano e multiplicador no lugar da categoria (I-03).
 */
export function LinhaItem({ item, selecionado, arrastando, fim, className = '', style, ref, ...resto }: Props) {
  const v = valoresDe(item)
  const temDano = !!v.dano
  return (
    <li
      ref={ref}
      {...resto}
      style={style}
      className={`op-item${selecionado ? ' sel' : ''}${arrastando ? ' arrastando' : ''} ${className}`}
      role="option"
      aria-selected={selecionado}
    >
      <span
        className="ic"
        style={item.elemento ? ({ '--c': `var(${ELEMENTOS[item.elemento]})` } as CSSProperties) : undefined}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconeDe(item) }} />
      </span>
      <span className="nome">{item.nome}</span>
      {temDano ? <span className="c2">{v.dano}</span> : <span className="c2 cat">{ROMANO[v.categoria]}</span>}
      <span className="c3">{item.arma ? `x${v.criticoMult}` : temDano ? '—' : ''}</span>
      <span className="esp">{v.espacos}</span>
      {fim}
    </li>
  )
}
