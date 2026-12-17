import type { MouseEvent, PointerEvent } from 'react'

/**
 * Fecha um véu (fundo de popup, folha, dice tray, MenuLeque) ao tocar fora do conteúdo.
 *
 * Fecha no `click`, não no `pointerdown`: se o véu sumisse já no toque, o `click` que vem depois
 * cairia no que está atrás (ex.: rolar uma perícia ao fechar o dice tray). Assim o véu ainda
 * está lá para receber o clique inteiro. Só fecha se o toque começou e terminou no próprio véu.
 */
export function toqueFora(fechar: () => void) {
  return {
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      e.currentTarget.dataset.toqueFora = e.target === e.currentTarget ? '1' : ''
    },
    onClick: (e: MouseEvent<HTMLElement>) => {
      const comecouNoVeu = e.currentTarget.dataset.toqueFora === '1'
      e.currentTarget.dataset.toqueFora = ''
      if (comecouNoVeu && e.target === e.currentTarget) fechar()
    },
  }
}
