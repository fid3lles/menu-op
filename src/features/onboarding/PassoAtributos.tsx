import { useState } from 'react'
import { ATRIBUTOS, nomeDoGrau, PERICIAS, type PericiaId } from '@/data/pericias'
import { pedidoDeTeste, useRolagem } from '@/features/dice/rolagem'
import { Bandeja } from '@/features/menus/Bandeja'
import { Pericias } from '@/features/sheet/Pericias'
import { periciaDe, type Character } from '@/types/character'
import { ATRS, atributosFinais, montarFicha, aumentos, EFEITO_ATRIBUTO, limparPericias, pontosRestantes } from './regras'
import type { PropsPasso } from './TelaOnboarding'

/** Fundo de cada atributo: o d20 completo (com as faces), maior e translúcido, atrás do número. */
const D20_ATR = (
  <svg className="d20" viewBox="0 0 24 24" aria-hidden="true">
    <path className="c" d="M12 1.6 21.4 7v10L12 22.4 2.6 17V7Z" />
    <path className="f" d="M12 6.2 17.4 15H6.6Z" />
    <path className="l" d="M12 1.6V6.2M2.6 7l4 8M21.4 7l-4 8M6.6 15 2.6 17M17.4 15l4 2M6.6 15 12 22.4 17.4 15M2.6 7 12 6.2 21.4 7" />
  </svg>
)

/** Número que troca com a animação do total da Defesa da ficha (cresce e volta), a cada mudança. */
export function NumeroAnimado({ valor, className }: { valor: number; className?: string }) {
  const [anterior, setAnterior] = useState(valor)
  const [dir, setDir] = useState<'desce' | 'sobe' | ''>('')
  if (anterior !== valor) {
    setDir(valor < anterior ? 'desce' : 'sobe')
    setAnterior(valor)
  }
  return (
    <b key={valor} className={`onb-num ${dir}${className ? ` ${className}` : ''}`}>
      {valor}
    </b>
  )
}

/** Passo 2 · Atributos (ON-03): 4 pontos (3 no NEX 0%), um atributo a 0 por +1 ponto, máximo 3; aumentos por NEX. */
export function PassoAtributos({ s, mudar, bandeja }: PropsPasso) {
  const r = pontosRestantes(s)
  const finais = atributosFinais(s)
  const temZero = ATRS.some((a) => s.atr[a] === 0)
  const lista = aumentos(s)

  // Depois dos pontos da criação, o NEX dá +1 em 20/50/80/95%: os mesmos − / + distribuem esses.
  const livresNex = lista.filter((n) => !s.aum[n])
  const faseNex = r === 0 && lista.length > 0
  const aumentosDe = (a: (typeof ATRS)[number]) => lista.filter((n) => s.aum[n] === a)

  // INT menor pode deixar livres/graus sobrando: o passo 5 avisa; só limpa o que deixou de valer.
  function aumentar(a: (typeof ATRS)[number]) {
    mudar((x) => {
      if (faseNex) {
        const n = livresNex[0]
        if (n) x.aum[n] = a
      } else x.atr[a]++
      limparPericias(x)
    })
  }
  // O "−" tira primeiro um aumento de NEX daquele atributo (o mais alto); sem aumento, mexe na criação.
  function diminuir(a: (typeof ATRS)[number]) {
    mudar((x) => {
      const meus = aumentosDe(a)
      if (meus.length) delete x.aum[meus[meus.length - 1]]
      else x.atr[a]--
      limparPericias(x)
    })
  }

  const verPericias = () =>
    bandeja(
      <Bandeja titulo="Perícias" className="pericias" onFechar={() => bandeja(null)}>
        <PopupPericias ficha={montarFicha(s)} />
      </Bandeja>,
    )

  return (
    <div className="onb-atributos">
      <button type="button" className="op-btn2 onb-ver-pericias" aria-haspopup="dialog" onClick={verPericias}>
        Perícias
      </button>
      <p className={`onb-restantes${r < 0 ? ' neg' : ''}`} role="status">
        {r < 0 ? (
          <>
            Passou <NumeroAnimado valor={-r} /> {r === -1 ? 'ponto' : 'pontos'} do limite
          </>
        ) : faseNex ? (
          <>
            NEX {s.nex}% te garante mais <NumeroAnimado valor={livresNex.length} />{' '}
            {livresNex.length === 1 ? 'ponto' : 'pontos'} de atributo
          </>
        ) : (
          <>
            <NumeroAnimado valor={r} /> {r === 1 ? 'ponto restante' : 'pontos restantes'} para atribuir
          </>
        )}
      </p>

      <div className="op-atrs">
        {ATRS.map((a) => {
          const v = s.atr[a]
          const temAumento = aumentosDe(a).length > 0
          const podeMais = faseNex ? livresNex.length > 0 && finais[a] < 5 : v < 3 && r > 0
          const podeMenos = temAumento || (v > 0 && !(v === 1 && temZero))
          const cheio = faseNex ? finais[a] >= 5 : v >= 3
          return (
            <div key={a} className={`op-atr onb-atr${v === 0 ? ' zero' : ''}${cheio ? ' max' : ''}`}>
              <div className="dado">
                {D20_ATR}
                <NumeroAnimado valor={finais[a]} />
                <span>{ATRIBUTOS[a].sigla}</span>
              </div>
              <div className="ctl">
                <button aria-label={`Diminuir ${ATRIBUTOS[a].nome}`} disabled={!podeMenos} onClick={() => diminuir(a)}>
                  −
                </button>
                <button aria-label={`Aumentar ${ATRIBUTOS[a].nome}`} disabled={!podeMais} onClick={() => aumentar(a)}>
                  +
                </button>
              </div>
              <span className="nome">{ATRIBUTOS[a].nome}</span>
              <span className="ef">{EFEITO_ATRIBUTO[a]}</span>
            </div>
          )
        })}
      </div>

      <p className="op-det-desc regra">
        Todos começam em <b>1</b>. Distribua <b>{s.nex === 0 ? 3 : 4} pontos</b> (máximo <b>3</b> na criação). Baixar um atributo
        para <b>0</b> dá <b>+1 ponto</b> — só um.
        {lista.length > 0 && (
          <>
            {' '}
            Depois, o NEX dá <b>+1</b> em {lista.map((n) => `${n}%`).join(', ')} (até <b>5</b>).
          </>
        )}
      </p>
    </div>
  )
}

/**
 * A lista de Perícias da ficha, com a ficha como ela sairia agora (atributos de agora; treinamento só
 * se já houver origem/classe). O d20 de cada perícia rola o teste no dice tray, para sentir a chance.
 */
function PopupPericias({ ficha }: { ficha: Character }) {
  function rolar(id: PericiaId) {
    const def = PERICIAS.find((p) => p.id === id)!
    const { grau, bonus } = periciaDe(ficha, id)
    useRolagem
      .getState()
      .rolar(
        pedidoDeTeste(
          `${def.nome} · ${ATRIBUTOS[def.atributo].sigla}`,
          { atributo: ficha.atributos[def.atributo], grau, bonusFixo: bonus },
          nomeDoGrau(grau),
          def.atributo,
        ),
      )
  }
  return (
    <div className="onb-popup-pericias">
      <Pericias character={ficha} onRolar={rolar} semBonus />
    </div>
  )
}
