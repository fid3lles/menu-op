import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { PopupTexto } from '@/components/PopupTexto'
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

/** Faixa com rolagem lateral, as setas ◀ ▶ nas bordas e o fade nas pontas. */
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
  // Fade nas pontas, só do lado em que ainda há o que rolar.
  const classeFaixa = `op-faixa-tempo${limites.ini ? '' : ' fade-ini'}${limites.fim ? '' : ' fade-fim'}`
  return { faixa, medir, setas, classeFaixa }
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
  const { faixa, medir, setas, classeFaixa } = useFaixa()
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
      <div className={classeFaixa} ref={faixa} onScroll={medir}>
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
  const { faixa, medir, setas, classeFaixa } = useFaixa()
  const trilho = useRef<HTMLDivElement>(null)
  /** Poder com a descrição aberta no popup "Expandir descrição". */
  const [lendo, setLendo] = useState<number | null>(null)
  const fecharLeitura = useCallback(() => setLendo(null), [])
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
      <div className={classeFaixa} ref={faixa} onScroll={medir}>
        <div className="op-trilho-tempo" ref={trilho}>
          <span className="linha" style={{ left: linha.esq, right: 'auto', width: linha.larg }} aria-hidden="true">
            <i style={{ '--p': `${preenchido}px` } as CSSProperties} />
          </span>
          {/* Depois do NEX 99% a linha segue, some aos poucos e termina na caveira. */}
          <span className="cauda" style={{ left: linha.esq + linha.larg }} aria-hidden="true" />
          <span className="caveira" aria-hidden="true">
            <svg viewBox="0 0 32 32">
              <path d="M16 1c-7.5 0-15 3.75-15 9.375 0 3.75 2.813 5.625 2.813 9.375 0 2.813-0.937 2.813-0.937 4.688 0 0.937 3.001 2 5.625 2.813v3.75h15.001v-3.75c0 0 5.66-1.747 5.625-2.813-0.058-1.747-0.937-1.875-0.937-4.688 0-1.875 2.852-5.714 2.813-9.375-0.002-5.625-7.501-9.375-15.001-9.375zM10.374 12.249c2.071 0 3.75 1.679 3.75 3.75s-1.679 3.75-3.75 3.75-3.75-1.679-3.75-3.75c0-2.071 1.679-3.75 3.75-3.75zM21.625 12.249c2.071 0 3.75 1.679 3.75 3.75s-1.679 3.75-3.75 3.75-3.75-1.679-3.75-3.75c0-2.071 1.679-3.75 3.75-3.75zM16 18.812c0.937 0 2.813 3.75 2.813 4.688 0 1.875 0 1.875-0.937 1.875h-3.75c-0.937 0-0.937 0-0.937-1.875-0.001-0.938 1.874-4.688 2.812-4.688z" />
            </svg>
          </span>
          {trilha.poderes.map((p, i) => {
            const estado = i <= ix ? 'aprendido' : i === ix + 1 ? 'proximo' : 'bloqueado'
            const rotulo = estado === 'aprendido' ? 'Aprendido' : estado === 'proximo' ? `Próximo · faltam ${p.nex - nex}%` : 'Bloqueado'
            return (
              <Etapa
                key={p.nex}
                nex={p.nex}
                nome={p.nome}
                efeito={p.efeito}
                estado={estado}
                rotulo={rotulo}
                onExpandir={() => setLendo(i)}
              />
            )
          })}
        </div>
      </div>
      {lendo != null && (
        <PopupTexto
          titulo={trilha.poderes[lendo].nome}
          subtitulo={`${trilha.nome} · NEX ${trilha.poderes[lendo].nex}%`}
          onFechar={fecharLeitura}
        >
          {trilha.poderes[lendo].efeito}
        </PopupTexto>
      )}
    </section>
  )
}

interface PropsEtapa {
  nex: number
  nome: string
  efeito: string
  estado: 'aprendido' | 'proximo' | 'bloqueado'
  rotulo: string
  onExpandir: () => void
}

/**
 * Card de um poder na linha do tempo. Se a descrição não cabe na altura do card, ela é cortada
 * com um fade e aparece "Expandir descrição", que abre o texto inteiro num popup.
 */
function Etapa({ nex, nome, efeito, estado, rotulo, onExpandir }: PropsEtapa) {
  const texto = useRef<HTMLParagraphElement>(null)
  const [corta, setCorta] = useState(false)
  useLayoutEffect(() => {
    const el = texto.current
    if (!el) return
    const medir = () => setCorta(el.scrollHeight > el.clientHeight + 1)
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(el)
    return () => ro.disconnect()
  }, [efeito])
  return (
    <div className={`op-etapa ${estado}${corta ? ' corta' : ''}`} role="group" aria-label={`${nome}, NEX ${nex}%, ${rotulo}`}>
      <span className="marco" aria-hidden="true" />
      <span className="nex">NEX {nex}%</span>
      <span className="estado">{rotulo}</span>
      <h4>{nome}</h4>
      <p ref={texto}>{efeito}</p>
      {corta && (
        <button className="op-link expandir" onClick={onExpandir}>
          Expandir descrição
        </button>
      )}
    </div>
  )
}
