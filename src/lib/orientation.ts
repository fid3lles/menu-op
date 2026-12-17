import { useEffect, useState } from 'react'
import { ehNativo } from './plataforma'

const portraitQuery = '(orientation: portrait)'

/** true quando o aparelho está em retrato (o app é feito para paisagem). */
export function useIsPortrait() {
  const [isPortrait, setIsPortrait] = useState(() => window.matchMedia(portraitQuery).matches)

  useEffect(() => {
    const mql = window.matchMedia(portraitQuery)
    const onChange = (e: MediaQueryListEvent) => setIsPortrait(e.matches)
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [])

  return isPortrait
}

/**
 * No navegador, a trava de orientação só funciona em tela cheia (e não existe no Safari/iOS).
 * Precisa ser chamada a partir de um toque do usuário. No app nativo a trava e a tela cheia
 * já vêm do sistema (MB-04, MB-05), então não faz nada. No computador (sem tela de toque)
 * também não: lá a tela cheia só atrapalha.
 */
export async function enterFullscreenLandscape() {
  if (ehNativo || !window.matchMedia('(pointer: coarse)').matches) return
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' })
    }
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (o: 'landscape') => Promise<void>
    }
    await orientation.lock?.('landscape')
  } catch {
    // Sem suporte: o aviso de "gire o aparelho" continua cobrindo o caso.
  }
}
