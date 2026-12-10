import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { CLASSES, type Classe, type Trilha } from '@/data/catalogoHabilidades'
import { NEX_TRILHA } from './regras'

interface Props {
  classe?: Classe
  trilha?: Trilha
  nex: number
  onEscolherTrilha: (trilha: Trilha) => void
  onEscolherClasse: (classe: Classe) => void
}

const SETA = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M15 5l-7 7 7 7" />
  </svg>
)
/** Quanto cada toque nas setas rola (uma etapa + o espaço). */
const PASSO = 248

/** Faixa com rolagem lateral e as setas ◀ ▶ nas bordas (desligam no fim). */
function useFaixa() {
  const faixa = useRef<HTMLDivElement>(null)
  const [limites, setLimites] = useState({ ini: true, fim: true })
  const medir = useCallback(() => {
    const fx = faixa.current
    if (!fx) return
    setLimites({ ini: fx.scrollLeft < 4, fim: fx.scrollLeft + fx.clientWidth >= fx.scrollWidth - 4 })
  }, [])
  useEffect(() => {
    const fx = faixa.current
    if (!fx) return
    const ro = new ResizeObserver(medir)
    ro.observe(fx)
    return () => ro.disconnect()
  }, [medir])
  const setas = (
    <>
      <button className="op-seta esq" aria-label="Rolar para a esquerda" disabled={limites.ini} onClick={() => faixa.current?.scrollBy({ left: -PASSO })}>
        {SETA}
      </button>
      <button className="op-seta dir" aria-label="Rolar para a direita" disabled={limites.fim} onClick={() => faixa.current?.scrollBy({ left: PASSO })}>
        {SETA}
      </button>
    </>
  )
  return { faixa, medir, setas }
}

/**
 * Aba Progressão (TELA-HABILIDADES 4): os 4 poderes da trilha numa linha do tempo de NEX, com os
 * estados aprendido / próximo / bloqueado. Sem trilha, mostra as 5 trilhas da classe — para
 * consulta abaixo do NEX 10% e para escolher a partir dele.
 */
export function ProgressaoTrilha({ classe, trilha, nex, onEscolherTrilha, onEscolherClasse }: Props) {
  if (!classe) {
    return (
      <section className="op-prog" aria-label="Progressão">
        <div className="op-prog-classe">
          <p className="op-trilhas-aviso">
            A ficha ainda não tem uma classe do livro. Escolha a classe do agente para ver as trilhas dela.
          </p>
          <div>
            {CLASSES.map((c) => (
              <button key={c.id} className="op-btn2" onClick={() => onEscolherClasse(c)}>
                {c.nome}
              </button>
            ))}
          </div>
        </div>
      </section>
    )
  }
  if (!trilha || nex < NEX_TRILHA) return <EscolhaTrilha classe={classe} nex={nex} onEscolher={onEscolherTrilha} />
  return <LinhaDoTempo key={trilha.nome} trilha={trilha} nex={nex} />
}

function EscolhaTrilha({ classe, nex, onEscolher }: { classe: Classe; nex: number; onEscolher: (t: Trilha) => void }) {
  const { faixa, medir, setas } = useFaixa()
  const consulta = nex < NEX_TRILHA
  return (
    <section className="op-prog" aria-label="Trilhas">
      <p className="op-trilhas-aviso">
        {consulta ? (
          <>
            A trilha é escolhida no <b>NEX 10%</b>. Estas são as 5 trilhas de <b>{classe.nome}</b>, só para consulta.
          </>
        ) : (
          <>
            Você chegou ao <b>NEX 10%</b>: escolha a trilha de <b>{classe.nome}</b>. Ela dá poderes em 10%, 40%, 65% e 99%.
          </>
        )}
      </p>
      {setas}
      <div className="op-faixa-tempo" ref={faixa} onScroll={medir}>
        <div className="op-trilhas">
          {classe.trilhas.map((t) => (
            <div key={t.nome} className={`op-trilha${consulta ? ' consulta' : ''}`}>
              <h4>{t.nome}</h4>
              <ol>
                {t.poderes.map((p) => (
                  <li key={p.nex}>
                    <b>{p.nex}%</b>
                    <span>{p.nome}</span>
                  </li>
                ))}
              </ol>
              {!consulta && (
                <button className="op-btn2 cheio" onClick={() => onEscolher(t)}>
                  Escolher esta trilha
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function LinhaDoTempo({ trilha, nex }: { trilha: Trilha; nex: number }) {
  const { faixa, medir, setas } = useFaixa()
  const trilho = useRef<HTMLDivElement>(null)
  const [abertas, setAbertas] = useState<number[]>([])
  const [linha, setLinha] = useState<{ esq: number; larg: number; px: number }>({ esq: 0, larg: 0, px: 0 })
  const [preenchido, setPreenchido] = useState(0)

  // Última etapa já alcançada (-1 = nenhuma).
  const ix = trilha.poderes.reduce((acc, p, i) => (nex >= p.nex ? i : acc), -1)

  // A linha liga os marcadores e se enche até o NEX atual, proporcional entre as etapas.
  useLayoutEffect(() => {
    const tr = trilho.current
    const fx = faixa.current
    if (!tr || !fx) return
    const medirLinha = () => {
      const cs = [...tr.querySelectorAll<HTMLElement>('.op-etapa')]
      if (!cs.length) return
      const centro = (i: number) => cs[i].offsetLeft + 20
      const base = centro(0)
      const fim = centro(cs.length - 1)
      let px = 0
      if (ix >= cs.length - 1) px = fim - base
      else if (ix >= 0) {
        const a = trilha.poderes[ix].nex
        const b = trilha.poderes[ix + 1].nex
        px = centro(ix) - base + (centro(ix + 1) - centro(ix)) * ((nex - a) / (b - a))
      }
      setLinha({ esq: base, larg: fim - base, px })
    }
    medirLinha()
    // Abre já rolada até o próximo poder.
    const cs = tr.querySelectorAll<HTMLElement>('.op-etapa')
    const alvo = cs[Math.min(ix + 1, cs.length - 1)]
    if (alvo) fx.scrollTo({ left: Math.max(0, alvo.offsetLeft - fx.clientWidth / 2 + alvo.offsetWidth / 2), behavior: 'instant' })
    medir()
    const ro = new ResizeObserver(medirLinha)
    ro.observe(tr)
    return () => ro.disconnect()
  }, [faixa, ix, medir, nex, trilha])

  // O preenchimento anima a partir do zero ao abrir a aba.
  useEffect(() => {
    const t = setTimeout(() => setPreenchido(linha.px), 30)
    return () => clearTimeout(t)
  }, [linha.px])

  return (
    <section className="op-prog" aria-label={`Progressão da trilha ${trilha.nome}`}>
      {setas}
      <div className="op-faixa-tempo" ref={faixa} onScroll={medir}>
        <div className="op-trilho-tempo" ref={trilho}>
          <span className="linha" style={{ left: linha.esq, right: 'auto', width: linha.larg }} aria-hidden="true">
            <i style={{ '--p': `${preenchido}px` } as CSSProperties} />
          </span>
          {trilha.poderes.map((p, i) => {
            const estado = i <= ix ? 'aprendido' : i === ix + 1 ? 'proximo' : 'bloqueado'
            const rotulo = estado === 'aprendido' ? 'Aprendido' : estado === 'proximo' ? `Próximo · faltam ${p.nex - nex}%` : 'Bloqueado'
            const aberta = abertas.includes(i)
            return (
              <button
                key={p.nex}
                className={`op-etapa ${estado}${aberta ? ' aberta' : ''}`}
                aria-expanded={aberta}
                aria-label={`${p.nome}, NEX ${p.nex}%, ${rotulo}`}
                onClick={() => setAbertas((a) => (a.includes(i) ? a.filter((x) => x !== i) : [...a, i]))}
              >
                <span className="marco" aria-hidden="true" />
                <span className="nex">NEX {p.nex}%</span>
                <span className="estado">{rotulo}</span>
                <h4>{p.nome}</h4>
                <p>{p.efeito}</p>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
