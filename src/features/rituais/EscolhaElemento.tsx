import type { CSSProperties } from 'react'
import fundoRespingos from '@/assets/rituais/fundo-respingos.png'
import { COR_TEXTO_ELEMENTO, ELEMENTOS_ESCOLHA, ELEMENTOS_RITUAL, simboloDe } from '@/data/rituais'
import type { ElementoRitual } from '@/types/rituais'

/** Onde cada símbolo fica no painel (em %) e o ritmo da sua flutuação: espalhados, sem fila. */
const LUGAR: Record<string, { x: number; y: number; dur: number }> = {
  conhecimento: { x: 18, y: 34, dur: 6.2 },
  energia: { x: 44, y: 70, dur: 7.4 },
  morte: { x: 64, y: 28, dur: 5.6 },
  sangue: { x: 84, y: 66, dur: 6.8 },
}

interface Props {
  nome: string
  /** Elementos que dá para escolher agora; os outros (já aprendidos) aparecem apagados. */
  disponiveis: ElementoRitual[]
  onEscolher: (el: ElementoRitual) => void
  onCancelar: () => void
}

/**
 * Escolha do elemento de um ritual "à escolha" (Amaldiçoar Arma): os símbolos espalhados pelo
 * painel, flutuando devagar em volta do próprio lugar e brilhando na cor do seu elemento.
 */
export function EscolhaElemento({ nome, disponiveis, onEscolher, onCancelar }: Props) {
  return (
    <>
      {/* Respingos ao fundo, no mesmo "vidro jateado" da marca dos Detalhes. */}
      <i className="marca respingos" style={{ '--img': `url("${fundoRespingos}")` } as CSSProperties} aria-hidden="true" />
    <div className="op-escolhe-el">
      <div className="cab">
        <div>
          <b>{nome}</b> <span>· escolha o elemento</span>
        </div>
        <button className="op-link" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
      <div className="op-elementos" role="radiogroup" aria-label="Elemento">
        {ELEMENTOS_ESCOLHA.map((el, i) => {
          const livre = disponiveis.includes(el)
          return (
            <button
              key={el}
              type="button"
              role="radio"
              aria-checked={false}
              className={`elemento${livre ? '' : ' off'}`}
              disabled={!livre}
              title={livre ? ELEMENTOS_RITUAL[el] : `${ELEMENTOS_RITUAL[el]}: já aprendido`}
              style={
                {
                  '--c': `var(${COR_TEXTO_ELEMENTO[el]})`,
                  '--img': `url("${simboloDe(el)}")`,
                  '--atraso': `${i * -0.6}s`,
                  '--dur': `${LUGAR[el].dur}s`,
                  left: `${LUGAR[el].x}%`,
                  top: `${LUGAR[el].y}%`,
                } as CSSProperties
              }
              onClick={() => onEscolher(el)}
            >
              <i aria-hidden="true" />
              <span>{ELEMENTOS_RITUAL[el]}</span>
            </button>
          )
        })}
      </div>
    </div>
    </>
  )
}
