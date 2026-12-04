import type { KeyboardEvent } from 'react'
import type { AttributeKey, Attributes } from '@/types/character'
import { ATRIBUTOS_DISCOS, ATRIBUTOS_FIXO } from './arte'

const ORDEM: AttributeKey[] = ['agi', 'int', 'vig', 'pre', 'for']

interface Props {
  valores: Attributes
  /** Atributo sendo rolado (contorno acento). */
  ativo?: AttributeKey | null
  onRolar: (key: AttributeKey) => void
}

/** Diagrama de cinco discos (p. 329, invertido). Toque no disco = rolar o atributo. */
export function Atributos({ valores, ativo, onRolar }: Props) {
  const teclado = (key: AttributeKey) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onRolar(key)
    }
  }

  return (
    <svg
      className="atributos"
      viewBox="0 0 360 344"
      preserveAspectRatio="xMidYMin meet"
      role="group"
      aria-label="Atributos"
    >
      <g dangerouslySetInnerHTML={{ __html: ATRIBUTOS_FIXO }} />
      {ORDEM.map((key) => {
        const d = ATRIBUTOS_DISCOS[key]
        return (
          <g
            key={key}
            className={`at${ativo === key ? ' on' : ''}`}
            tabIndex={0}
            role="button"
            aria-label={`${d.nome} ${valores[key]}, rolar`}
            onClick={() => onRolar(key)}
            onKeyDown={teclado(key)}
          >
            <path className="disco" d={d.d} />
            <text className="val" x={d.x} y={d.yVal}>
              {valores[key]}
            </text>
            <text className="nome" x={d.x} y={d.yNome}>
              {d.nome}
            </text>
            <text className="sig" x={d.x} y={d.ySig}>
              {d.sigla}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
