import { useLayoutEffect, useRef, useState } from 'react'
import { periciaDe, type Character, type DefesaFicha } from '@/types/character'

/** Escudo de borda irregular do design system (viewBox 0 0 56 64). */
const ESCUDO = "<path class=\"borda\" d=\"M28.0 3.2 L31.2 3.5 L33.5 4.6 L36.8 6.0 L40.2 6.6 L43.1 7.6 L45.6 8.2 L48.6 9.6 L51.5 10.4 L51.5 13.1 L51.8 15.6 L52.4 18.0 L51.5 21.9 L52.0 23.8 L52.5 27.6 L51.6 29.9 L51.4 33.7 L51.3 37.1 L50.3 40.4 L48.3 44.4 L46.8 46.9 L45.0 49.6 L42.4 51.6 L40.2 54.8 L37.8 56.5 L34.1 57.9 L31.4 59.8 L27.6 60.7 L24.6 59.7 L22.0 58.1 L18.2 56.7 L15.9 54.3 L13.1 52.0 L11.0 49.9 L8.6 47.0 L7.0 44.3 L5.4 40.6 L4.7 37.7 L3.7 33.8 L3.7 29.8 L4.0 27.6 L4.0 24.8 L3.6 21.9 L3.9 18.2 L4.3 16.2 L3.5 12.6 L4.3 9.8 L6.7 8.6 L9.5 8.4 L13.5 7.9 L16.0 6.0 L18.8 5.9 L22.4 4.9 L24.7 3.9Z\"/><path class=\"filete\" d=\"M28.0 7.9 L30.6 8.2 L32.5 9.2 L35.2 10.3 L38.0 10.8 L40.4 11.6 L42.4 12.2 L44.9 13.3 L47.3 14.0 L47.3 16.3 L47.5 18.4 L48.0 20.4 L47.3 23.7 L47.7 25.3 L48.1 28.5 L47.3 30.4 L47.2 33.6 L47.1 36.5 L46.3 39.2 L44.7 42.6 L43.4 44.6 L41.9 46.9 L39.8 48.6 L38.0 51.3 L36.0 52.7 L33.0 53.9 L30.8 55.5 L27.7 56.3 L25.3 55.4 L23.1 54.1 L20.0 52.9 L18.1 50.9 L15.8 49.0 L14.1 47.2 L12.1 44.8 L10.8 42.5 L9.5 39.4 L8.9 36.9 L8.1 33.7 L8.1 30.3 L8.3 28.5 L8.3 26.1 L8.0 23.7 L8.2 20.6 L8.5 18.9 L7.9 15.9 L8.6 13.5 L10.5 12.5 L12.8 12.3 L16.1 11.9 L18.2 10.3 L20.5 10.3 L23.4 9.4 L25.3 8.6Z\"/>"

interface Props {
  character: Character
  onMudar: (defesa: DefesaFicha) => void
}

/**
 * Defesa = 10 + AGI + Equip. + Outros (livro v1.3). Bloqueio e Esquiva são reações:
 * Bloqueio = bônus de Fortitude e Esquiva = Defesa + bônus de Reflexos, ambos só se treinado.
 * Esses dois vêm calculados, mas o jogador pode sobrescrever (homebrew); apagar o campo volta ao cálculo.
 */
export function Defesa({ character, onMudar }: Props) {
  const d = character.defesa ?? {}
  const agi = character.atributos.agi
  const total = 10 + agi + (d.equip ?? 0) + (d.outros ?? 0)

  const fort = periciaDe(character, 'fortitude')
  const refl = periciaDe(character, 'reflexos')
  const bloqueioCalc = fort.grau > 0 ? fort.grau + fort.bonus : undefined
  const esquivaCalc = refl.grau > 0 ? total + refl.grau + refl.bonus : undefined

  const totalRef = useRef<HTMLOutputElement>(null)
  const anterior = useRef(total)
  useLayoutEffect(() => {
    const el = totalRef.current
    if (!el || anterior.current === total) return
    anterior.current = total
    el.classList.remove('muda')
    void el.offsetWidth
    el.classList.add('muda')
  }, [total])

  const mudar = (campo: keyof DefesaFicha) => (v: number | undefined) => onMudar({ ...d, [campo]: v })

  return (
    <section className="op-defesa" aria-label="Defesa">
      <div className="escudo-box">
        <svg className="escudo" viewBox="0 0 56 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ESCUDO }} />
        <output className="total" ref={totalRef} aria-label={`Defesa ${total}`}>
          {total}
        </output>
      </div>
      <div className="calc">
        <h3>Defesa</h3>
        <div className="formula">
          <span>
            =10+AGI&thinsp;<b>{agi}</b>+
          </span>
          <label>
            <CampoMini valor={d.equip} placeholder="0" rotulo="Bônus de equipamento" onMudar={mudar('equip')} />
            <small>Equip.</small>
          </label>
          <span>+</span>
          <label>
            <CampoMini valor={d.outros} placeholder="0" rotulo="Outros bônus" onMudar={mudar('outros')} />
            <small>Outros</small>
          </label>
        </div>
      </div>
      <div className="reacoes">
        <label className="reacao">
          <CampoMini
            grande
            valor={d.bloqueio ?? bloqueioCalc}
            placeholder="–"
            rotulo="Bloqueio"
            onMudar={mudar('bloqueio')}
          />
          <small>Bloqueio</small>
        </label>
        <label className="reacao">
          <CampoMini
            grande
            valor={d.esquiva ?? esquivaCalc}
            placeholder="–"
            rotulo="Esquiva"
            onMudar={mudar('esquiva')}
          />
          <small>Esquiva</small>
        </label>
      </div>
    </section>
  )
}

interface CampoProps {
  valor: number | undefined
  placeholder: string
  rotulo: string
  grande?: boolean
  onMudar: (v: number | undefined) => void
}

/** Campo numérico `.op-mini`: aceita negativo; vazio = sem valor. Normaliza ao sair do campo. */
function CampoMini({ valor, placeholder, rotulo, grande, onMudar }: CampoProps) {
  const [rascunho, setRascunho] = useState<string | null>(null)

  return (
    <input
      className={`op-mini${grande ? ' grande' : ''}`}
      inputMode="numeric"
      enterKeyHint="done"
      aria-label={rotulo}
      placeholder={placeholder}
      value={rascunho ?? (valor === undefined ? '' : String(valor))}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => {
        const t = e.target.value.replace(/[^\d-]/g, '').slice(0, 4)
        setRascunho(t)
        if (t === '') onMudar(undefined)
        else if (/^-?\d+$/.test(t)) onMudar(parseInt(t, 10))
      }}
      onBlur={() => setRascunho(null)}
      onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
    />
  )
}
