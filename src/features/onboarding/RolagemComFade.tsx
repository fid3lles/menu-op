import type { ReactNode } from 'react'
import { useFaixaLateral } from '@/lib/useFaixaLateral'

/**
 * Área que rola com fade nas pontas, só do lado em que ainda há conteúdo (classes `fade-ini` /
 * `fade-fim`). Componente próprio para medir desde que monta (mesmo quando aparece depois, como o
 * lado das escolhas da Classe).
 */
export function RolagemComFade({ eixo = 'y', className = '', children }: { eixo?: 'x' | 'y'; className?: string; children: ReactNode }) {
  const { faixa, medir, classe } = useFaixaLateral(eixo)
  return (
    <div className={`${className} ${classe}`} ref={faixa} onScroll={medir} onClick={() => requestAnimationFrame(medir)}>
      {children}
    </div>
  )
}
