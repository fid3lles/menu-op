import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from 'react'
import { ELEMENTOS_RITUAL, sigiloDe } from '@/data/rituais'
import type { RitualFicha } from '@/types/rituais'

type RitualVisual = Pick<RitualFicha, 'nome' | 'elemento' | 'elementoEscolhido' | 'catalogoId' | 'circulo'>

/** Sigilo do ritual (máscara branca); sem sigilo extraído, o símbolo do elemento esmaecido. */
export function SigiloRitual({ ritual }: { ritual: Omit<RitualVisual, 'circulo'> }) {
  const s = sigiloDe(ritual)
  return (
    <i
      className={`op-sigilo${s.provisorio ? ' provisorio' : ''}`}
      style={{ '--img': `url("${s.url}")` } as CSSProperties}
      aria-hidden="true"
    />
  )
}

interface Props extends HTMLAttributes<HTMLLIElement> {
  ritual: RitualVisual
  selecionado?: boolean
  arrastando?: boolean
  /** No catálogo, ritual de elemento à escolha mostra "À escolha" no lugar do elemento. */
  aEscolha?: boolean
  /** Já conhecido (catálogo): esmaecido. */
  ja?: boolean
  /** Botão "+" ou o ✓ de conhecido, no canto. */
  canto?: ReactNode
  ref?: Ref<HTMLLIElement>
}

/** Card da grade de rituais: sigilo · nome (2 linhas) · etiqueta do elemento e círculo. */
export function CardRitual({ ritual, selecionado, arrastando, aEscolha, ja, canto, className = '', ref, ...resto }: Props) {
  return (
    <li
      ref={ref}
      role="option"
      aria-selected={!!selecionado}
      {...resto}
      className={`op-ritual op-el-${ritual.elemento}${selecionado ? ' sel' : ''}${arrastando ? ' arrastando' : ''}${ja ? ' ja' : ''} ${className}`}
    >
      <SigiloRitual ritual={ritual} />
      <span className="txt">
        <span className="nome">{ritual.nome}</span>
        <span className="rod">
          {aEscolha ? (
            <span className="op-etq-el escolha">À escolha</span>
          ) : (
            <span className="op-etq-el">{ELEMENTOS_RITUAL[ritual.elemento]}</span>
          )}
          <span className="op-circ">{ritual.circulo}º</span>
        </span>
      </span>
      {canto}
    </li>
  )
}
