import type { HTMLAttributes, ReactNode } from 'react'
import { ELEMENTOS_RITUAL } from '@/data/rituais'
import type { HabilidadeFicha } from '@/types/habilidades'
import { NOME_FONTE } from './regras'

type Linha = Pick<HabilidadeFicha, 'nome' | 'fonte' | 'elemento'>

interface Props extends Omit<HTMLAttributes<HTMLLIElement>, 'children'> {
  habilidade: Linha
  /** Linha pequena sob o nome ("NEX 5% · automática", "Requer Int 2"). */
  detalhe?: string
  selecionado?: boolean
  /** Coluna da direita: custo em PE na lista, "+"/✓ no catálogo. */
  fim?: ReactNode
}

/** Selo da fonte: Origem/Classe/Trilha; os paranormais mostram o elemento, na cor dele. */
export function SeloFonte({ habilidade: h }: { habilidade: Linha }) {
  const paranormal = h.fonte === 'paranormal'
  return (
    <span className={`op-fonte${paranormal ? ' paranormal' : ''}`}>
      {paranormal && h.elemento ? ELEMENTOS_RITUAL[h.elemento] : NOME_FONTE[h.fonte]}
    </span>
  )
}

/** Uma habilidade por linha, no estilo da lista de Perícias (TELA-HABILIDADES 3.1). */
export function LinhaHabilidade({ habilidade: h, detalhe, selecionado, fim, className = '', ...resto }: Props) {
  return (
    <li
      className={`op-hab${h.elemento ? ` op-el-${h.elemento}` : ''}${selecionado ? ' sel' : ''} ${className}`}
      role="option"
      aria-selected={!!selecionado}
      {...resto}
    >
      <span className="nome">
        {h.nome}
        {detalhe && <small>{detalhe}</small>}
      </span>
      <SeloFonte habilidade={h} />
      <span className="pe">{fim}</span>
    </li>
  )
}

/** Custo em PE da coluna da direita ("2 PE"). */
export function CustoPe({ pe }: { pe?: number }) {
  if (pe == null) return null
  return (
    <>
      {pe}
      <small>PE</small>
    </>
  )
}
