import { useEffect, useRef, type PointerEvent } from 'react'

/** Barra de rolagem de pincel: a nativa fica escondida e esta é desenhada igual em todo aparelho. */
export function useBarraDePincel() {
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
    // Linhas entrando e saindo (inventário, catálogo filtrado) também mudam a altura total.
    const mo = new MutationObserver(atualizar)
    mo.observe(l, { childList: true })
    atualizar()
    return () => {
      l.removeEventListener('scroll', atualizar)
      ro.disconnect()
      mo.disconnect()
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
