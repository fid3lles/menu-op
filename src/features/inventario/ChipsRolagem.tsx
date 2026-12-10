import { useLayoutEffect, useRef, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  className?: string
  'aria-label'?: string
}

/**
 * Faixa de chips com rolagem lateral própria. As pontas ganham um fade quando há mais
 * chips escondidos para aquele lado (classes `fade-ini` / `fade-fim`).
 */
export function ChipsRolagem({ children, className, 'aria-label': rotulo }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const atualizar = () => {
      const max = el.scrollWidth - el.clientWidth
      el.classList.toggle('fade-ini', el.scrollLeft > 1)
      el.classList.toggle('fade-fim', el.scrollLeft < max - 1)
    }
    atualizar()
    el.addEventListener('scroll', atualizar, { passive: true })
    const ro = new ResizeObserver(atualizar)
    ro.observe(el)
    for (const filho of el.children) ro.observe(filho)
    return () => {
      el.removeEventListener('scroll', atualizar)
      ro.disconnect()
    }
  })

  return (
    <div ref={ref} className={`op-chips op-chips-rolagem${className ? ` ${className}` : ''}`} role="group" aria-label={rotulo}>
      {children}
    </div>
  )
}
