import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react'
import { RECURSOS } from '@/data/recursos'
import type { SecaoMenu } from '@/data/secoesMenu'
import type { Recurso, RecursoKey } from '@/types/character'
import { MenuLeque } from './MenuLeque'

interface Props {
  valores: Record<RecursoKey, Recurso>
  onAbrir: (key: RecursoKey) => void
  onMenu: (secao: SecaoMenu) => void
  /** Seção aberta agora (o leque troca ela por "Ficha"). */
  secaoAtual?: SecaoMenu
}

/** Rodapé fixo com SAN · PV · PE e o botão do MenuLeque. Tocar numa barra abre o ajuste de valor. */
export function Recursos({ valores, onAbrir, onMenu, secaoAtual }: Props) {
  // Sem transições na primeira renderização; liberadas dois frames depois.
  const [inicial, setInicial] = useState(true)
  useEffect(() => {
    let f2 = 0
    const f1 = requestAnimationFrame(() => (f2 = requestAnimationFrame(() => setInicial(false))))
    return () => {
      cancelAnimationFrame(f1)
      cancelAnimationFrame(f2)
    }
  }, [])

  return (
    <footer className={`op-recursos com-menu${inicial ? ' inicial' : ''}`}>
      {RECURSOS.map((r) => (
        <Barra key={r.key} sigla={r.sigla} nome={r.nome} recurso={valores[r.key]} onAbrir={() => onAbrir(r.key)} />
      ))}
      <MenuLeque onEscolher={onMenu} atual={secaoAtual} />
    </footer>
  )
}

const reduzMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface BarraProps {
  sigla: string
  nome: string
  recurso: Recurso
  onAbrir: () => void
}

function Barra({ sigla, nome, recurso, onAbrir }: BarraProps) {
  const { atual, max } = recurso
  const el = useRef<HTMLDivElement>(null)
  const valor = useRef<HTMLSpanElement>(null)
  const anterior = useRef<number | null>(null)
  const quadro = useRef(0)

  useLayoutEffect(() => {
    const b = el.current
    const v = valor.current
    if (!b || !v) return
    const ant = anterior.current
    anterior.current = atual
    const pct = `${max > 0 ? (Math.min(Math.max(atual, 0), max) / max) * 100 : 0}%`

    b.classList.remove('dano', 'cura')
    void b.offsetWidth
    if (ant !== null && atual < ant) b.classList.add('dano')
    else if (ant !== null && atual > ant) b.classList.add('cura')
    b.style.setProperty('--pct', pct)
    b.style.setProperty('--rastro', pct)
    b.classList.toggle('critico', atual > 0 && max > 0 && atual / max <= 0.25)

    // Número conta até o valor novo.
    cancelAnimationFrame(quadro.current)
    const escrever = (n: number) => (v.innerHTML = `${n}<small> / ${max}</small>`)
    const de = ant ?? atual
    if (de === atual || reduzMovimento()) {
      escrever(atual)
      return
    }
    const t0 = performance.now()
    const passo = (t: number) => {
      const p = Math.min(1, (t - t0) / 450)
      escrever(Math.round(de + (atual - de) * (1 - Math.pow(1 - p, 3))))
      if (p < 1) quadro.current = requestAnimationFrame(passo)
    }
    quadro.current = requestAnimationFrame(passo)
  }, [atual, max])

  useEffect(() => () => cancelAnimationFrame(quadro.current), [])

  const teclado = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onAbrir()
    }
  }

  return (
    <div
      ref={el}
      className={`op-barra ${sigla.toLowerCase()}`}
      tabIndex={0}
      role="button"
      aria-label={`${nome}: ${atual} de ${max}. Ajustar`}
      onClick={onAbrir}
      onKeyDown={teclado}
    >
      <span className="sigla">{sigla}</span>
      <div className="trilho">
        <div className="rastro" />
        <div className="preench" />
      </div>
      <span className="valor" ref={valor} />
    </div>
  )
}
