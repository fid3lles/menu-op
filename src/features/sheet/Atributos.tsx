import type { KeyboardEvent } from 'react'
import { CampoNumero } from '@/components/CampoNumero'
import type { AttributeKey, Attributes } from '@/types/character'
import { ATRIBUTOS_DISCOS, ATRIBUTOS_FIXO } from './arte'

const ORDEM: AttributeKey[] = ['agi', 'int', 'vig', 'pre', 'for']

interface Props {
  valores: Attributes
  /** Atributo sendo rolado (contorno acento). */
  ativo?: AttributeKey | null
  /** Modo de edição da ficha: o valor de cada disco vira um campo e tocar no disco não rola. */
  editando?: boolean
  onRolar: (key: AttributeKey) => void
  onMudar?: (key: AttributeKey, valor: number) => void
}

/** Diagrama de cinco discos (p. 329, invertido). Toque no disco = rolar o atributo. */
export function Atributos({ valores, ativo, editando, onRolar, onMudar }: Props) {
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
            className={`at${ativo === key ? ' on' : ''}${editando ? ' editando' : ''}`}
            tabIndex={editando ? -1 : 0}
            role={editando ? undefined : 'button'}
            aria-label={editando ? undefined : `${d.nome} ${valores[key]}, rolar`}
            onClick={() => !editando && onRolar(key)}
            onKeyDown={editando ? undefined : teclado(key)}
          >
            <path className="disco" d={d.d} />
            {editando ? (
              <foreignObject x={d.x - 20} y={d.yVal - 15} width={40} height={27}>
                <CampoNumero
                  className="op-campo-atr"
                  valor={valores[key]}
                  rotulo={d.nome}
                  negativo={false}
                  digitos={2}
                  obrigatorio
                  onMudar={(v) => v !== undefined && onMudar?.(key, v)}
                />
              </foreignObject>
            ) : (
              <text className="val" x={d.x} y={d.yVal}>
                {valores[key]}
              </text>
            )}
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
