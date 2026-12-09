import type { useBarraDePincel } from '@/lib/useBarraDePincel'

interface Props {
  barra: ReturnType<typeof useBarraDePincel>
}

/** Trilho + pega da barra de rolagem de pincel (o par da lista vem de `useBarraDePincel`). */
export function BarraDePincel({ barra }: Props) {
  return (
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
  )
}
