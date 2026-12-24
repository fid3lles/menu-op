import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Bandeja } from '@/features/menus/Bandeja'
import { FECHAR } from '@/features/menus/icones'
import { FUNDO_ANEIS } from '@/features/sheet/arte'
import { useFaixaLateral } from '@/lib/useFaixaLateral'
import { criarFicha } from '@/store/fichasStore'
import { PassoAtributos } from './PassoAtributos'
import { PassoClasse } from './PassoClasse'
import { PassoConceito } from './PassoConceito'
import { PassoOrigem } from './PassoOrigem'
import { PassoPericias } from './PassoPericias'
import { PassoRevisao } from './PassoRevisao'
import { algoPreenchido, falta, montarFicha, novoEstado, PASSOS, primeiroIncompleto, type Estado } from './regras'

interface Props {
  /** Cancelar: volta ao Menu principal. */
  onSair: () => void
}

/** Recebe o rascunho para mudar; pode devolver um aviso (ex.: "Trocar a classe limpou…"). */
export type Mudar = (fazer: (s: Estado) => string | null | void) => void

export interface PropsPasso {
  s: Estado
  mudar: Mudar
  avisar: (texto: string) => void
  irPara: (passo: number) => void
  /**
   * Abre (ou fecha, com null) um painel sobre o véu. Uma função recebe o rascunho atual e é
   * chamada de novo a cada mudança (painéis de escolha que mostram o que já foi escolhido).
   */
  bandeja: (painel: Painel | null) => void
}

export type Painel = ReactNode | ((s: Estado) => ReactNode)

export interface Retrato {
  arquivo: File
  url: string
  video: boolean
}

/**
 * Criar ficha → Começar do zero (TELA-ONBOARDING): os 6 passos do livro (Conceito, Atributos,
 * Origem, Classe, Perícias, Revisão) para qualquer NEX de 0% a 99%, com as regras travadas (ON-07):
 * o "Próximo" só libera quando o passo está completo e dentro da regra.
 */
export function TelaOnboarding({ onSair }: Props) {
  const [s, setS] = useState<Estado>(novoEstado)
  const [passo, setPasso] = useState(0)
  const [retrato, setRetrato] = useState<Retrato | null>(null)
  const [bandeja, setBandeja] = useState<Painel | null>(null)
  // Embrulhado: o useState trataria uma função como atualizador.
  const abrirBandeja = useCallback((p: Painel | null) => setBandeja(() => p), [])
  const [aviso, setAviso] = useState<string | null>(null)
  const [criando, setCriando] = useState(false)
  // A dica do slider de NEX só anima na primeira vez que o Conceito aparece.
  const [viuConceito, setViuConceito] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Miolo com fade em cima/embaixo, só do lado em que ainda há o que rolar (como no dice tray).
  // Toques podem abrir/fechar conteúdo (Descrição), então mede de novo depois deles.
  const { faixa: corpo, medir, classe: fade } = useFaixaLateral('y')

  const avisar = useCallback((texto: string) => {
    setAviso(texto)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAviso(null), 2200)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])
  // A URL do retrato é liberada ao trocar a mídia ou sair.
  useEffect(
    () => () => {
      if (retrato) URL.revokeObjectURL(retrato.url)
    },
    [retrato],
  )

  // Rascunho mais recente: várias mudanças seguidas partem sempre da última.
  const atual = useRef(s)
  const mudar = useCallback<Mudar>(
    (fazer) => {
      const d = structuredClone(atual.current)
      const msg = fazer(d)
      atual.current = d
      setS(d)
      if (msg) avisar(msg)
    },
    [avisar],
  )

  const irPara = useCallback(
    (i: number) => {
      const bloqueio = primeiroIncompleto(s, i)
      const destino = i > passo && bloqueio >= 0 ? bloqueio : i
      if (destino !== i) avisar(`Complete o passo ${bloqueio + 1} antes`)
      if (destino !== 0) setViuConceito(true)
      setPasso(destino)
    },
    [s, passo, avisar],
  )

  // Cada passo começa do topo.
  useEffect(() => {
    corpo.current?.scrollTo({ top: 0 })
    medir()
  }, [passo, corpo, medir])

  const fechar = useCallback(() => setBandeja(null), [])
  function cancelar() {
    if (!algoPreenchido(s) && !retrato) return onSair()
    setBandeja(
      <Bandeja
        titulo="Cancelar criação"
        onFechar={fechar}
        acoes={
          <>
            <button className="op-btn2" onClick={fechar}>
              Voltar
            </button>
            <button className="op-btn" onClick={onSair}>
              Descartar
            </button>
          </>
        }
      >
        <p className="op-det-desc">
          Sair agora descarta o que você preencheu em <b>{s.nome.trim() || 'novo agente'}</b>.
        </p>
      </Bandeja>,
    )
  }

  async function criar() {
    if (criando) return
    setCriando(true)
    try {
      // Abre a ficha nova; o App sai do onboarding sozinho.
      await criarFicha(montarFicha(s), retrato?.arquivo)
    } catch {
      setCriando(false)
      avisar('Não deu para criar a ficha. Tente de novo.')
    }
  }

  const faltaAqui = falta(s, passo)
  const incompleto = passo === 5 ? primeiroIncompleto(s, 5) : -1
  const linha =
    faltaAqui ??
    (incompleto >= 0
      ? `Falta completar o passo ${incompleto + 1} (${PASSOS[incompleto]})`
      : passo === 5
        ? 'Tudo certo. Confira e crie a ficha.'
        : 'Tudo certo neste passo')
  const bloqueado = !!faltaAqui || incompleto >= 0 || criando

  const props: PropsPasso = { s, mudar, avisar, irPara, bandeja: abrirBandeja }
  return (
    <div className="op-menus op-onb">
      <div className="op-fundo" aria-hidden="true">
        <div className="vinheta" />
        <svg viewBox="0 0 200 200" dangerouslySetInnerHTML={{ __html: FUNDO_ANEIS }} />
        <div className="grao" />
      </div>

      <div className="view">
        <header className="op-onb-cab">
          <ol className="op-passos" aria-label="Passos da criação">
            {PASSOS.map((nome, i) => {
              const feito = i < passo && !falta(s, i)
              return (
                <li key={nome}>
                  <button
                    className={`op-passo${feito ? ' feito' : ''}`}
                    aria-current={i === passo ? 'step' : undefined}
                    onClick={() => irPara(i)}
                  >
                    <span className="n">{feito ? '✓' : i + 1}</span>
                    <span className="t">{nome}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <button className="op-fechar" aria-label="Cancelar criação" onClick={cancelar}>
            {FECHAR}
          </button>
        </header>

        {/* No Conceito e na Origem quem rola é só a lista (retrato/pesquisa ficam parados); nos outros, o miolo. */}
        <div
          className={`op-onb-corpo ${passo === 0 || passo === 2 || passo === 3 ? 'so-campos' : fade}`}
          ref={corpo}
          onScroll={medir}
          onClick={() => requestAnimationFrame(medir)}
        >
          {passo === 0 && <PassoConceito {...props} retrato={retrato} onRetrato={setRetrato} animarNex={!viuConceito} />}
          {passo === 1 && <PassoAtributos {...props} />}
          {passo === 2 && <PassoOrigem {...props} />}
          {passo === 3 && <PassoClasse {...props} />}
          {passo === 4 && <PassoPericias {...props} />}
          {passo === 5 && <PassoRevisao {...props} retrato={retrato} />}
        </div>

        <footer className="op-onb-rod">
          <span className={`falta ${faltaAqui || incompleto >= 0 ? 'erro' : 'ok'}`} role="status">
            {!faltaAqui && incompleto < 0 && (
              <svg className="marca-ok" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4.5 12.5l5 5 10-11" />
              </svg>
            )}
            {linha}
          </span>
          <button className="op-btn2" disabled={passo === 0} onClick={() => irPara(passo - 1)}>
            Voltar
          </button>
          <button className="op-btn" disabled={bloqueado} onClick={() => (passo < 5 ? irPara(passo + 1) : void criar())}>
            {passo === 5 ? (criando ? 'Criando…' : 'Criar ficha') : 'Próximo'}
          </button>
        </footer>
      </div>

      <div className={`op-veu${bandeja ? ' on' : ''}`} onClick={fechar} />
      {typeof bandeja === 'function' ? bandeja(s) : bandeja}
      <div className={`op-toast${aviso ? ' on' : ''}`} role="status">
        {aviso}
      </div>
    </div>
  )
}
