import type { MouseEvent } from 'react'
import { BarraDePincel } from '@/components/BarraDePincel'
import { CampoNumero } from '@/components/CampoNumero'
import { ATRIBUTOS, PERICIAS, type PericiaId } from '@/data/pericias'
import { periciaDe, type Character } from '@/types/character'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import { D20 } from './arte'

interface Props {
  character: Character
  /** Modo de edição da ficha: o bônus total de cada perícia vira um campo. */
  editando?: boolean
  onRolar: (id: PericiaId) => void
  /** Novo bônus total (treinamento + bônus); quem chama guarda a diferença como bônus fixo. */
  onMudar?: (id: PericiaId, total: number) => void
  /** Esconde a coluna Bônus (popup de perícias da criação de ficha). */
  semBonus?: boolean
}

const formatarBonus = (v: number) => (v > 0 ? `+${v}` : `${v}`)

/** Reinicia uma animação de classe CSS (remove, força reflow, adiciona). */
function reiniciarClasse(el: Element, classe: string) {
  el.classList.remove(classe)
  void (el as HTMLElement).offsetWidth
  el.classList.add(classe)
}

/** Lista rolável das 28 perícias com bônus total e botão de d20. Só a lista rola. */
export function Pericias({ character, editando, onRolar, onMudar, semBonus }: Props) {
  const barra = useBarraDePincel()

  function clicar(e: MouseEvent<HTMLButtonElement>, id: PericiaId) {
    reiniciarClasse(e.currentTarget, 'rolando')
    onRolar(id)
  }

  return (
    <section className={`op-pericias${semBonus ? ' sem-bonus' : ''}`} aria-label="Perícias">
      <div className="op-faixa">Perícias</div>
      <div className="cab" aria-hidden="true">
        <span>Perícia</span>
        <span>Atrib.</span>
        {!semBonus && <span>Bônus</span>}
        <span>Rolar</span>
      </div>
      <div className="corpo">
        <ul className="lista" ref={barra.lista}>
          {PERICIAS.map((def) => {
            const { grau, bonus } = periciaDe(character, def.id)
            const treinada = grau > 0
            return (
              <li key={def.id} className={`op-pericia${treinada ? ' treinada' : ''}`}>
                <span className="nome">
                  {def.nome}
                  {def.somenteTreinada && (
                    <i className="marca" title="Somente treinada">
                      *
                    </i>
                  )}
                  {def.carga && (
                    <i className="marca" title="Penalidade de carga">
                      ✚
                    </i>
                  )}
                </span>
                <span className="atr">{ATRIBUTOS[def.atributo].sigla}</span>
                {semBonus ? null : editando ? (
                  <CampoNumero
                    className="bonus editavel"
                    valor={grau + bonus}
                    rotulo={`Bônus de ${def.nome}`}
                    digitos={3}
                    obrigatorio
                    onMudar={(v) => v !== undefined && onMudar?.(def.id, v)}
                  />
                ) : (
                  <span className="bonus">{formatarBonus(grau + bonus)}</span>
                )}
                <button
                  className="op-dado"
                  aria-label={`Rolar ${def.nome}`}
                  onClick={(e) => clicar(e, def.id)}
                  onAnimationEnd={(e) => e.currentTarget.classList.remove('rolando')}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: D20 }} />
                </button>
              </li>
            )
          })}
        </ul>
        <BarraDePincel barra={barra} />
      </div>
      <p className="legenda">✚ Penalidade de carga · * Somente treinada</p>
    </section>
  )
}
