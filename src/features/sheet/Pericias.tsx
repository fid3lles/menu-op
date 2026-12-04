import { useEffect, useRef, type MouseEvent, type PointerEvent } from 'react'
import { ATRIBUTOS, PERICIAS, type PericiaId } from '@/data/pericias'
import { periciaDe, type Character } from '@/types/character'
import { D20 } from './arte'

interface Props {
  character: Character
  onRolar: (id: PericiaId) => void
}

const formatarBonus = (v: number) => (v > 0 ? `+${v}` : `${v}`)

/** Reinicia uma animação de classe CSS (remove, força reflow, adiciona). */
function reiniciarClasse(el: Element, classe: string) {
  el.classList.remove(classe)
  void (el as HTMLElement).offsetWidth
  el.classList.add(classe)
}

/** Lista rolável das 28 perícias com bônus total e botão de d20. Só a lista rola. */
export function Pericias({ character, onRolar }: Props) {
  const barra = useBarraDePincel()

  function clicar(e: MouseEvent<HTMLButtonElement>, id: PericiaId) {
    reiniciarClasse(e.currentTarget, 'rolando')
    onRolar(id)
  }

  return (
    <section className="op-pericias" aria-label="Perícias">
      <div className="op-faixa">Perícias</div>
      <div className="cab" aria-hidden="true">
        <span>Perícia</span>
        <span>Atrib.</span>
        <span>Bônus</span>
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
                <span className="bonus">{formatarBonus(grau + bonus)}</span>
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
        <div className="op-rolagem" aria-hidden="true" ref={barra.trilho} onPointerDown={barra.tocarTrilho}>
          <div
            className="pega"
            ref={barra.pega}
            onPointerDown={barra.iniciar}
            onPointerMove={barra.mover}
            onPointerUp={barra.soltar}
            onPointerCancel={barra.soltar}
          />
        </div>
      </div>
      <p className="legenda">✚ Penalidade de carga · * Somente treinada</p>
    </section>
  )
}

/** Barra de rolagem de pincel: a nativa fica escondida e esta é desenhada igual em todo aparelho. */
function useBarraDePincel() {
  const lista = useRef<HTMLUListElement>(null)
  const trilho = useRef<HTMLDivElement>(null)
  const pega = useRef<HTMLDivElement>(null)
  const arrasto = useRef<{ y0: number; s0: number } | null>(null)

  useEffect(() => {
    const l = lista.current
    const bar = trilho.current
    const p = pega.current
    if (!l || !bar || !p) return

    const atualizar = () => {
      const vis = l.clientHeight
      const tot = l.scrollHeight
      bar.hidden = tot <= vis + 1
      if (bar.hidden) return
      const H = bar.clientHeight
      const h = Math.max(32, (H * vis) / tot)
      const y = ((H - h) * l.scrollTop) / (tot - vis)
      p.style.height = `${h}px`
      p.style.transform = `translateY(${y}px)`
    }

    l.addEventListener('scroll', atualizar, { passive: true })
    const ro = new ResizeObserver(atualizar)
    ro.observe(l)
    atualizar()
    return () => {
      l.removeEventListener('scroll', atualizar)
      ro.disconnect()
    }
  }, [])

  return {
    lista,
    trilho,
    pega,
    iniciar(e: PointerEvent<HTMLDivElement>) {
      const l = lista.current
      if (!l) return
      arrasto.current = { y0: e.clientY, s0: l.scrollTop }
      e.currentTarget.setPointerCapture(e.pointerId)
      trilho.current?.classList.add('arrastando')
    },
    mover(e: PointerEvent<HTMLDivElement>) {
      const l = lista.current
      const bar = trilho.current
      if (!arrasto.current || !l || !bar) return
      const H = bar.clientHeight - e.currentTarget.offsetHeight
      l.scrollTop = arrasto.current.s0 + ((e.clientY - arrasto.current.y0) * (l.scrollHeight - l.clientHeight)) / H
    },
    soltar() {
      arrasto.current = null
      trilho.current?.classList.remove('arrastando')
    },
    tocarTrilho(e: PointerEvent<HTMLDivElement>) {
      const l = lista.current
      if (e.target !== e.currentTarget || !l) return
      const r = e.currentTarget.getBoundingClientRect()
      l.scrollTop = ((e.clientY - r.top) / r.height) * (l.scrollHeight - l.clientHeight)
    },
  }
}
