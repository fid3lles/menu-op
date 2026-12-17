import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Faixa com rolagem lateral e fade nas pontas, só do lado em que ainda há o que rolar
 * (rodapé de botões "Rolar:" da tela de Combate e do dice tray). Com `eixo = 'y'`, mede a rolagem
 * vertical (miolo do painel do dice tray).
 */
export function useFaixaLateral(eixo: 'x' | 'y' = 'x') {
  const faixa = useRef<HTMLDivElement>(null)
  const [limites, setLimites] = useState({ ini: true, fim: true })
  const medir = useCallback(() => {
    const fx = faixa.current
    if (!fx) return
    if (eixo === 'y') setLimites({ ini: fx.scrollTop < 4, fim: fx.scrollTop + fx.clientHeight >= fx.scrollHeight - 4 })
    else setLimites({ ini: fx.scrollLeft < 4, fim: fx.scrollLeft + fx.clientWidth >= fx.scrollWidth - 4 })
  }, [eixo])
  useEffect(() => {
    const fx = faixa.current
    if (!fx) return
    const ro = new ResizeObserver(medir)
    ro.observe(fx)
    // Botões que entram ou saem (ex.: "Rolando…" → "Dano · Crítico") mudam a largura do conteúdo.
    const mo = new MutationObserver(medir)
    mo.observe(fx, { childList: true, subtree: true, characterData: true })
    return () => {
      ro.disconnect()
      mo.disconnect()
    }
  }, [medir])
  const classe = `faixa${limites.ini ? '' : ' fade-ini'}${limites.fim ? '' : ' fade-fim'}`
  return { faixa, medir, classe }
}
