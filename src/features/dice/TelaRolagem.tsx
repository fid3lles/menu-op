import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Lados } from '@/lib/dano'
import type { CenaDados } from './cena/CenaDados'
import type { LadosFisicos } from './cena/poliedros'
import { useFaixaLateral } from '@/lib/useFaixaLateral'
import { useRolagem, type AcaoRolagem, type ResumoRolagem } from './rolagem'
import { toqueFora } from '@/lib/toqueFora'

import { reduzirMovimento as reduzMovimento, useOpcoes } from '@/store/opcoesStore'
import { liberarSom, tocarChocalho } from '@/lib/somDados'
import { vibrarDados } from '@/lib/vibrar'

/** d3 é jogado como d6 e lido pela metade (arredondada para cima). */
const fisico = (l: Lados): LadosFisicos => (l === 3 ? 6 : l)
const converter = (l: Lados, v: number) => (l === 3 ? Math.ceil(v / 2) : v)

/**
 * Dice tray: aparece em toda rolagem do app. Os dados são arremessados numa bandeja 3D com física,
 * e o resultado (com bônus, grau, crítico…) aparece no painel ao lado quando eles param.
 */
export function TelaRolagem() {
  const pedido = useRolagem((s) => s.pedido)
  const fechar = useRolagem((s) => s.fechar)
  const rolarDeNovo = useRolagem((s) => s.rolarDeNovo)

  const caixa = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const cena = useRef<CenaDados | null>(null)
  const [semTresD, setSemTresD] = useState(false)
  const [cenaPronta, setCenaPronta] = useState(false)
  /** Resultado da última rolagem; só vale se for do pedido atual. */
  const [resultado, setResultado] = useState<{ id: number; resumo: ResumoRolagem } | null>(null)
  const aberto = pedido !== null
  const resumo = resultado && resultado.id === pedido?.id ? resultado.resumo : null
  const rolando = !resumo
  // Prévia com o maior valor de cada dado: reserva desde o início o espaço do título (selo e rótulo)
  // e da soma detalhada, para o painel não mudar de tamanho quando o resultado chega.
  const idPrevia = pedido?.id
  const previa = useMemo(() => {
    if (!pedido) return null
    try {
      return pedido.resolver(pedido.dados.map((l) => l))
    } catch {
      return null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPrevia])

  // Baixa a cena 3D com o app ocioso, para a primeira rolagem abrir na hora.
  useEffect(() => {
    const pre = () => void import('./cena/CenaDados').catch(() => {})
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(pre, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const t = setTimeout(pre, 2000)
    return () => clearTimeout(t)
  }, [])

  // Cria a cena quando o tray abre e a destrói quando fecha.
  useEffect(() => {
    if (!aberto) return
    let vivo = true
    let observador: ResizeObserver | null = null
    import('./cena/CenaDados')
      .then(({ CenaDados }) => {
        if (!vivo || !canvas.current || !caixa.current) return
        const c = new CenaDados(canvas.current)
        cena.current = c
        const medir = () => {
          const r = caixa.current!.getBoundingClientRect()
          c.redimensionar(r.width, r.height)
        }
        medir()
        observador = new ResizeObserver(medir)
        observador.observe(caixa.current)
        setCenaPronta(true)
      })
      .catch((erro) => {
        console.error('[dice tray] 3D indisponível, usando sorteio simples.', erro)
        if (vivo) setSemTresD(true)
      })
    return () => {
      vivo = false
      observador?.disconnect()
      cena.current?.destruir()
      cena.current = null
      setCenaPronta(false)
      setSemTresD(false)
    }
  }, [aberto])

  // Joga os dados a cada pedido novo (inclusive "Rolar" de novo).
  const idPedido = pedido?.id
  const podeRolar = cenaPronta || semTresD
  useEffect(() => {
    if (!pedido || !podeRolar) return
    let vivo = true

    const terminar = (valoresFisicos: number[]) => {
      if (!vivo) return
      const valores = pedido.dados.map((l, i) => converter(l, valoresFisicos[i]))
      const r = pedido.resolver(valores)
      pedido.aoResolver?.(r)
      cena.current?.destacar(
        r.dados.map((d) => d.estado),
        !!r.critico,
      )
      setResultado({ id: pedido.id, resumo: r })
      vibrarDados()
    }

    const c = cena.current
    const semFisica = !c || reduzMovimento() || useOpcoes.getState().pularAnimacao
    // Som: com a física rodando, cada batida toca sozinha; sem ela, um chocalhar curto.
    liberarSom()
    if (semFisica) tocarChocalho(pedido.dados.length)
    if (c) {
      c.lancar(pedido.dados.map(fisico), pedido.tema).then(terminar)
      // Opções: "Pular animação" ou "Reduzir movimento" → os dados já aparecem parados.
      if (semFisica) requestAnimationFrame(() => c.pular())
    } else {
      // Sem WebGL: sorteio simples, sem animação.
      queueMicrotask(() => terminar(pedido.dados.map((l) => 1 + Math.floor(Math.random() * fisico(l)))))
    }
    return () => {
      vivo = false
    }
    // Só um pedido novo (id) ou a cena ficar pronta disparam uma rolagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPedido, podeRolar])

  useEffect(() => {
    if (!aberto) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && fechar()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [aberto, fechar])

  if (!pedido) return null

  // Botões do rodapé: continuação do pedido (Dano, Crítico, Sim/Não…) ou "Rolar de novo".
  const acoes: (AcaoRolagem & { desativado?: boolean })[] = pedido.acoes
    ? resumo
      ? pedido.acoes(resumo)
      : [{ rotulo: 'Aguarde…', principal: true, rolagem: true, desativado: true, onClick: () => {} }]
    : [{ rotulo: 'De novo', principal: true, rolagem: true, desativado: rolando, onClick: rolarDeNovo }]

  return (
    <div
      className="op-dados-fundo"
      {...toqueFora(fechar)}
      role="dialog"
      aria-modal="true"
      aria-label={`Rolagem de ${pedido.titulo}`}
    >
      <div
        ref={caixa}
        className={`op-dados-bandeja${rolando ? ' rolando' : ''}`}
        onPointerDown={() => rolando && cena.current?.pular()}
      >
        <canvas ref={canvas} aria-hidden="true" />
        {rolando && !semTresD && <span className="dica">Toque para pular</span>}
      </div>

      <aside className={`op-dados-painel op-rolagem-res${resumo?.critico ? ' crit' : ''}${pedido.estilo ? ` ${pedido.estilo}` : ''}`}>
        {/* Topo: nome da ação à esquerda e o X à direita. */}
        <div className="topo">
          <div className="titulo">
            <span className="op-rotulo">{pedido.titulo}</span>
            <Reserva
              className={`crit-txt${resumo?.seloFalha ? ' falha' : resumo?.seloOk ? ' ok' : ''}`}
              atual={resumo?.selo}
              reserva={previa?.selo}
            />
            <Reserva className="rotulo-total" atual={resumo?.rotuloTotal} reserva={previa?.rotuloTotal} />
          </div>
          <button className="op-fechar fechar" aria-label="Fechar" onClick={fechar}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </div>

        {/* Miolo (total, dados, cálculo e comentários): só ele rola; o topo e os botões ficam no lugar. */}
        <Corpo key={pedido.id}>
          {/* Total centralizado no topo do miolo: rola junto com a explicação. */}
          <div className="total">
            {resumo ? (
              <TotalAnimado key={pedido.id} alvo={resumo.total} critico={!!resumo.critico} prefixo={pedido.estilo === 'cura' ? '+' : ''} />
            ) : (
              <span className="t">–</span>
            )}
          </div>
          {resumo ? (
            <>
              <FaixaDados rotulo={`Dados: ${resumo.dados.map((d) => d.valor).join(', ')}`}>
                {resumo.dados.map((d, i) => (
                  <span key={i} className={d.estado === 'mantido' ? 'k' : d.estado === 'descartado' ? 'x' : undefined} title={`d${d.lados}`}>
                    {d.valor}
                  </span>
                ))}
              </FaixaDados>
              <Reserva bloco className="op-maquina" atual={resumo.soma} reserva={previa?.soma} />
              {resumo.avisos?.map((a) => (
                <p key={a} className="aviso-rolagem">
                  {a}
                </p>
              ))}
              {resumo.motivo && <p className="motivo">{resumo.motivo}</p>}
              {resumo.notas?.map((n) => (
                <p key={n} className="motivo">
                  {n}
                </p>
              ))}
            </>
          ) : (
            // Enquanto rola, os mesmos blocos ficam reservados (dados vazios, soma e motivo),
            // para o painel não mudar de tamanho quando o resultado chega.
            <>
              <FaixaDados rotulo="Rolando" esperando>
                {pedido.dados.map((l, i) => (
                  <span key={i} title={`d${l}`} />
                ))}
              </FaixaDados>
              <Reserva bloco className="op-maquina esperando" atual={`Rolando ${resumoDados(pedido.dados)}…`} reserva={previa?.soma} />
            </>
          )}
        </Corpo>

        {/* Rodapé delimitado por uma linha: pergunta (se houver) e botões. */}
        <div className="rodape">
          {resumo?.pergunta && <p className="pergunta">{resumo.pergunta}</p>}
          <AcoesRolagem acoes={acoes} />
        </div>
      </aside>
    </div>
  )
}

/** Miolo do painel: rola na vertical quando não cabe, com fade em cima/embaixo do lado que continua. */
function Corpo({ children }: { children: ReactNode }) {
  const { faixa, medir, classe } = useFaixaLateral('y')
  // Depois que o jogador rola o miolo uma vez, o indicador de "tem mais embaixo" não volta.
  const [rolou, setRolou] = useState(false)
  return (
    // A caixa de fora segura o indicador de "tem mais embaixo", que não rola junto com o texto.
    <div className={`corpo-caixa${classe.replace(/^faixa/, '')}${rolou ? ' rolou' : ''}`}>
      <div
        className={`corpo${classe.replace(/^faixa/, '')}`}
        ref={faixa}
        onScroll={(e) => {
          medir()
          if (e.currentTarget.scrollTop > 0) setRolou(true)
        }}
      >
        {children}
      </div>
      {/* Indicador "tem mais embaixo": pulsa no canto inferior direito enquanto há o que rolar. */}
      <span className="mais-abaixo" aria-hidden="true">
        <svg viewBox="-0.5 0 20 20">
          <g transform="translate(-324 -600)">
            <path d="M329.277067,616 C328.694576,616 328.221829,616.448 328.221829,617 L328.221829,619 C328.221829,619.552 328.694576,620 329.277067,620 C329.859559,620 330.332305,619.552 330.332305,619 L330.332305,617 C330.332305,616.448 329.859559,616 329.277067,616 L329.277067,616 Z M328.221829,609.343 C328.221829,609.896 328.694576,610.343 329.277067,610.343 C329.859559,610.343 330.332305,609.896 330.332305,609.343 L330.332305,604.207 C330.332305,603.761 331.03826,603.538 331.37066,603.853 L333.215216,605.536 C333.626759,605.926 334.356983,605.926 334.768526,605.536 C335.181124,605.145 335.18429,604.512 334.771692,604.122 L331.04037,600.585 C330.217284,599.805 328.881353,599.805 328.057212,600.585 L327.679437,600.941 L324.316393,604.121 C323.903795,604.512 323.890077,605.146 324.302675,605.536 C324.715273,605.927 325.355803,605.927 325.768401,605.536 L327.458892,603.855 C327.791292,603.54 328.221829,603.763 328.221829,604.209 L328.221829,609.343 Z M342.767231,614.336 L338.632808,616.493 C338.219155,616.765 337.658823,616.712 337.302153,616.374 C336.844179,615.94 336.910659,615.21 337.440389,614.857 L338.698233,614 L329.733985,614 C329.151494,614 328.675582,613.573 328.675582,613.02 C328.675582,612.31 329.3541,612.041 329.726599,612.041 L335.041833,612.033 L335.447044,607.716 C335.783665,606.759 336.734435,606.189 337.778065,606.387 L341.527326,606.719 C342.513974,606.906 342.995162,607.727 342.995162,608.68 L342.995162,613.515 C342.995162,613.844 343.0532,614.149 342.767231,614.336 L342.767231,614.336 Z" />
          </g>
        </svg>
      </span>
    </div>
  )
}

/**
 * Texto que ocupa sempre o maior espaço entre o valor atual e a reserva (a prévia com os dados no
 * máximo): os dois ficam empilhados na mesma célula e a reserva fica invisível.
 */
function Reserva({ atual, reserva, className = '', bloco }: { atual?: string | null; reserva?: string | null; className?: string; bloco?: boolean }) {
  if (!atual && !reserva) return null
  const Tag = bloco ? 'div' : 'span'
  return (
    <Tag className={`op-reserva ${className}`}>
      <span>{atual}</span>
      {reserva && reserva !== atual && (
        <span className="fantasma" aria-hidden="true">
          {reserva}
        </span>
      )}
    </Tag>
  )
}

/** "Dados:" fixo à esquerda e os dados rolados numa faixa com rolagem lateral e fade nas pontas. */
function FaixaDados({ rotulo, esperando, children }: { rotulo: string; esperando?: boolean; children: ReactNode }) {
  const { faixa, medir, classe } = useFaixaLateral()
  return (
    <div className="dd-linha op-rolar">
      <span className="rotulo">Dados:</span>
      <div className={`dd ${classe}${esperando ? ' esperando' : ''}`} ref={faixa} onScroll={medir} aria-label={rotulo}>
        {children}
      </div>
    </div>
  )
}

/**
 * Rodapé do painel. Quando os botões fazem outra rolagem, "Rolar:" fica fixo à esquerda e eles
 * vão numa faixa com rolagem lateral e fade nas pontas (como no rodapé da arma no Combate).
 */
function AcoesRolagem({ acoes }: { acoes: (AcaoRolagem & { desativado?: boolean })[] }) {
  const { faixa, medir, classe } = useFaixaLateral()
  const rolar = acoes.some((a) => a.rolagem)
  return (
    <div className="acoes op-rolar">
      {rolar && <span className="rotulo">Rolar:</span>}
      <div className={classe} ref={faixa} onScroll={medir}>
        {acoes.map((a) => (
          <button
            key={a.rotulo}
            className={`${a.principal ? 'op-btn' : 'op-btn2'}${a.realce ? ' realce' : ''}`}
            disabled={a.desativado}
            onClick={a.onClick}
            aria-label={a.rolagem ? `Rolar ${a.rotulo.toLowerCase()}` : undefined}
          >
            {a.rotulo}
          </button>
        ))}
      </div>
    </div>
  )
}

const DURACAO_CONTAGEM = 550

/**
 * Total do resultado: conta rápido de 0 até o valor (desacelerando no fim). Ao terminar ganha a
 * classe `pronto`; no crítico, o CSS acende um brilho que "respira" a partir daí.
 */
function TotalAnimado({ alvo, critico, prefixo = '' }: { alvo: number; critico: boolean; prefixo?: string }) {
  const [valor, setValor] = useState(() => (reduzMovimento() ? alvo : 0))
  const pronto = valor === alvo

  useEffect(() => {
    if (reduzMovimento()) return
    let quadro = 0
    const t0 = performance.now()
    const passo = (agora: number) => {
      const p = Math.min(1, (agora - t0) / DURACAO_CONTAGEM)
      setValor(Math.round(alvo * (1 - Math.pow(1 - p, 3))))
      if (p < 1) quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [alvo])

  return (
    <span className={`t${pronto ? ' pronto' : ''}${critico && pronto ? ' brilho' : ''}`} aria-live="polite" aria-label={String(alvo)}>
      {prefixo}
      {valor}
    </span>
  )
}

/** "3d20", "6d6 + 1d8". */
function resumoDados(dados: Lados[]) {
  const cont = new Map<Lados, number>()
  for (const l of dados) cont.set(l, (cont.get(l) ?? 0) + 1)
  return [...cont.entries()].map(([l, n]) => `${n}d${l}`).join(' + ')
}
