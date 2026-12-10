import { useEffect, useRef, useState } from 'react'
import type { Lados } from '@/lib/dano'
import type { CenaDados } from './cena/CenaDados'
import type { LadosFisicos } from './cena/poliedros'
import { useRolagem, type ResumoRolagem } from './rolagem'

const reduzMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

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
      cena.current?.destacar(
        r.dados.map((d) => d.estado),
        !!r.critico,
      )
      setResultado({ id: pedido.id, resumo: r })
    }

    const c = cena.current
    if (c) {
      c.lancar(pedido.dados.map(fisico), pedido.tema).then(terminar)
      if (reduzMovimento()) requestAnimationFrame(() => c.pular())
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

  return (
    <div
      className="op-dados-fundo"
      onPointerDown={(e) => e.target === e.currentTarget && fechar()}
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

      <aside className={`op-dados-painel op-rolagem-res${resumo?.critico ? ' crit' : ''}`}>
        <button className="op-fechar fechar" aria-label="Fechar" onClick={fechar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="h">
          <span>
            <span className="op-rotulo">{pedido.titulo}</span>
            {resumo?.selo && <span className="crit-txt">{resumo.selo}</span>}
          </span>
          {resumo ? (
            <TotalAnimado key={pedido.id} alvo={resumo.total} critico={!!resumo.critico} />
          ) : (
            <span className="t">–</span>
          )}
        </div>

        {resumo ? (
          <>
            <div className="dd" aria-label={`Dados: ${resumo.dados.map((d) => d.valor).join(', ')}`}>
              {resumo.dados.map((d, i) => (
                <span key={i} className={d.estado === 'mantido' ? 'k' : d.estado === 'descartado' ? 'x' : undefined} title={`d${d.lados}`}>
                  {d.valor}
                </span>
              ))}
            </div>
            <div className="op-maquina">{resumo.soma}</div>
            {resumo.motivo && <p className="motivo">{resumo.motivo}</p>}
          </>
        ) : (
          // Enquanto rola, os mesmos blocos ficam reservados (dados vazios, soma e motivo),
          // para o painel não mudar de tamanho quando o resultado chega.
          <>
            <div className="dd esperando" aria-label="Rolando">
              {pedido.dados.map((l, i) => (
                <span key={i} title={`d${l}`} />
              ))}
            </div>
            <div className="op-maquina esperando">Rolando {resumoDados(pedido.dados)}…</div>
          </>
        )}

        <div className="acoes">
          <button className="op-btn" onClick={rolarDeNovo} disabled={rolando}>
            Rolar
          </button>
        </div>
      </aside>
    </div>
  )
}

const DURACAO_CONTAGEM = 550

/**
 * Total do resultado: conta rápido de 0 até o valor (desacelerando no fim). Ao terminar ganha a
 * classe `pronto`; no crítico, o CSS acende um brilho que "respira" a partir daí.
 */
function TotalAnimado({ alvo, critico }: { alvo: number; critico: boolean }) {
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
