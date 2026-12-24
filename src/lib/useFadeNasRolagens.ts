import { useEffect, type RefObject } from 'react'

/**
 * Fade nas pontas de toda área que rola dentro de `raiz` e casa com `seletor`, só do lado em que
 * ainda há o que rolar. Marca os atributos `data-fade-ini` / `data-fade-fim` (o CSS faz a máscara)
 * e acompanha as áreas que entram depois (ex.: o painel de detalhes, que remonta a cada item).
 */
export function useFadeNasRolagens(raiz: RefObject<HTMLElement | null>, seletor: string) {
  useEffect(() => {
    const el = raiz.current
    if (!el) return
    const vistas = new Map<HTMLElement, () => void>()
    const ro = new ResizeObserver((entradas) => {
      for (const e of entradas) vistas.get(e.target as HTMLElement)?.()
    })

    function acompanhar(area: HTMLElement) {
      if (vistas.has(area)) return
      const medir = () => {
        area.toggleAttribute('data-fade-ini', area.scrollTop > 4)
        area.toggleAttribute('data-fade-fim', area.scrollTop + area.clientHeight < area.scrollHeight - 4)
      }
      vistas.set(area, medir)
      area.addEventListener('scroll', medir, { passive: true })
      ro.observe(area)
      for (const filho of area.children) ro.observe(filho)
      medir()
    }

    function procurar() {
      for (const [area, medir] of vistas)
        if (!el!.contains(area)) {
          area.removeEventListener('scroll', medir)
          ro.unobserve(area)
          vistas.delete(area)
        }
      el!.querySelectorAll<HTMLElement>(seletor).forEach(acompanhar)
      // Conteúdo novo dentro de uma área (lista filtrada, outro item) muda a altura.
      for (const medir of vistas.values()) medir()
    }

    procurar()
    const mo = new MutationObserver(procurar)
    mo.observe(el, { childList: true, subtree: true })
    return () => {
      mo.disconnect()
      ro.disconnect()
      for (const [area, medir] of vistas) area.removeEventListener('scroll', medir)
    }
  }, [raiz, seletor])
}
