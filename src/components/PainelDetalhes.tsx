import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type UIEvent } from 'react'

interface Props {
  /** Identidade do conteúdo: trocar remonta o painel (rolagem volta ao topo). */
  chave: string
  className?: string
  style?: CSSProperties
  /** Camada de fundo (ex.: marca-d'água do elemento), atrás do conteúdo. */
  fundo?: ReactNode
  /** Topo do conteúdo (imagem/sigilo, nome, selos). */
  topo: ReactNode
  /** Classe do bloco do topo (padrão: `op-det-topo`). */
  classeTopo?: string
  /** Miniatura + nome do cabeçalho compacto que aparece ao rolar (só com ações flutuantes). */
  compacto?: ReactNode
  children: ReactNode
  acoes?: ReactNode
  /** Ações fixas no canto superior direito, flutuando sobre o conteúdo, em vez de um rodapé. */
  acoesFlutuantes?: boolean
}

/**
 * Painel de Detalhes (Inventário, Rituais e as prévias dos catálogos). Com ações flutuantes, o
 * topo vira um cabeçalho compacto conforme rola (--p vai de 0 a 1) e nada cobre a barra de rolagem.
 */
export function PainelDetalhes({
  chave,
  className = '',
  style,
  fundo,
  topo,
  classeTopo = 'op-det-topo',
  compacto,
  children,
  acoes,
  acoesFlutuantes,
}: Props) {
  const secaoRef = useRef<HTMLElement>(null)
  const topoRef = useRef<HTMLDivElement>(null)
  const acoesRef = useRef<HTMLDivElement>(null)
  const rolarRef = useRef<HTMLDivElement>(null)
  const flutuante = !!acoes && !!acoesFlutuantes

  // Largura das ações (--acoes-w) e da barra de rolagem (--barra-w): o nome e o cabeçalho
  // compacto reservam esse espaço.
  useLayoutEffect(() => {
    const secao = secaoRef.current
    const acoesEl = acoesRef.current
    const rolar = rolarRef.current
    if (!flutuante || !secao || !acoesEl) return
    const medir = () => {
      secao.style.setProperty('--acoes-w', `${acoesEl.offsetWidth}px`)
      if (rolar) secao.style.setProperty('--barra-w', `${rolar.offsetWidth - rolar.clientWidth}px`)
      // Quanto do nome fica à altura do botão: só essas linhas desviam dele (--nome-desvio).
      const nome = secao.querySelector<HTMLElement>('.op-det-nome')
      if (nome && rolar) {
        const topoNome = nome.getBoundingClientRect().top + rolar.scrollTop
        const baseBotao = acoesEl.getBoundingClientRect().bottom
        secao.style.setProperty('--nome-desvio', `${Math.max(0, Math.ceil(baseBotao - topoNome + 4))}px`)
      }
    }
    medir()
    const ro = new ResizeObserver(medir)
    ro.observe(acoesEl)
    if (rolar) {
      ro.observe(rolar)
      for (const filho of rolar.children) ro.observe(filho)
    }
    return () => ro.disconnect()
  }, [chave, flutuante])

  function aoRolar(e: UIEvent<HTMLDivElement>) {
    const secao = secaoRef.current
    const topoEl = topoRef.current
    if (!secao || !topoEl) return
    const p = Math.min(1, Math.max(0, e.currentTarget.scrollTop / Math.max(1, topoEl.offsetHeight)))
    secao.style.setProperty('--p', p.toFixed(3))
    secao.classList.toggle('compacto', p > 0.6)
  }

  return (
    <section
      key={chave}
      ref={secaoRef}
      className={`op-detalhes${flutuante ? ' com-flutuante' : ''} ${className}`}
      style={style}
      aria-live="polite"
    >
      {fundo}
      {flutuante && compacto && (
        <div className="op-det-compacto" aria-hidden="true">
          {compacto}
        </div>
      )}
      <div className="rolar" ref={rolarRef} onScroll={flutuante ? aoRolar : undefined}>
        <div className={classeTopo} ref={topoRef}>
          {topo}
        </div>
        {children}
      </div>
      {acoes && (
        <div ref={acoesRef} className={`op-det-acoes${acoesFlutuantes ? ' flutuante' : ''}`}>
          {acoes}
        </div>
      )}
    </section>
  )
}

/**
 * Estado vazio dos Detalhes: um ícone (SVG em traço), uma imagem usada como máscara
 * (`imagem`, pintada com a cor do ícone) ou uma figura própria, e o texto.
 */
export function DetalhesVazio({
  icone,
  imagem,
  figura,
  texto,
  className = '',
}: {
  icone?: string
  imagem?: string
  /** Figura própria no lugar do ícone (ex.: os ícones de tipo de item). */
  figura?: ReactNode
  texto: string
  className?: string
}) {
  return (
    <section className={`op-detalhes ${className}`} aria-live="polite">
      <div className="vazio">
        <div>
          {figura ??
            (imagem ? (
            <i className="vazio-img" style={{ '--img': `url("${imagem}")` } as CSSProperties} aria-hidden="true" />
            ) : (
              icone && <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: icone }} />
            ))}
          {texto}
        </div>
      </div>
    </section>
  )
}
