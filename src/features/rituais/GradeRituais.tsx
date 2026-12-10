import { useRef, type CSSProperties } from 'react'
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { BarraDePincel } from '@/components/BarraDePincel'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import type { RitualFicha } from '@/types/rituais'
import { CardRitual } from './CardRitual'

interface Props {
  rituais: RitualFicha[]
  selecionado: string | null
  onSelecionar: (id: string) => void
  onReordenar: (rituais: RitualFicha[]) => void
  onAdicionar: () => void
}

/** Grade de rituais: faixa + contagem, cards 2 por linha (só a grade rola) e "Adicionar ritual" fixo embaixo. */
export function GradeRituais({ rituais, selecionado, onSelecionar, onReordenar, onAdicionar }: Props) {
  const barra = useBarraDePincel()
  const arrastou = useRef(false)
  // Toque longo (350 ms) começa a arrastar; mexer antes disso rola a grade normalmente.
  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { delay: 350, tolerance: 6 } }))

  function soltar(e: DragEndEvent) {
    setTimeout(() => (arrastou.current = false), 0)
    const { active, over } = e
    if (!over || active.id === over.id) return
    const de = rituais.findIndex((r) => r.id === active.id)
    const para = rituais.findIndex((r) => r.id === over.id)
    onReordenar(arrayMove(rituais, de, para))
  }

  return (
    <section className="op-inventario op-rituais" aria-label="Rituais">
      <div className="topo">
        <div className="op-faixa">Rituais</div>
        <span className="cont">
          <b>{rituais.length}</b> {rituais.length === 1 ? 'conhecido' : 'conhecidos'}
        </span>
      </div>
      <div className="corpo">
        <DndContext
          sensors={sensores}
          collisionDetection={closestCenter}
          onDragStart={() => {
            arrastou.current = true
            navigator.vibrate?.(10)
          }}
          onDragEnd={soltar}
          onDragCancel={() => (arrastou.current = false)}
        >
          <SortableContext items={rituais.map((r) => r.id)} strategy={rectSortingStrategy}>
            <ul className="op-grade-rituais" ref={barra.lista} role="listbox" aria-label="Rituais conhecidos">
              {rituais.length ? (
                rituais.map((r) => (
                  <CardArrastavel
                    key={r.id}
                    ritual={r}
                    selecionado={r.id === selecionado}
                    onSelecionar={() => !arrastou.current && onSelecionar(r.id)}
                  />
                ))
              ) : (
                <li className="op-grade-vazia">Nenhum ritual conhecido.</li>
              )}
            </ul>
          </SortableContext>
        </DndContext>
        <BarraDePincel barra={barra} />
      </div>
      <button className="op-add" onClick={onAdicionar}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Adicionar ritual
      </button>
    </section>
  )
}

function CardArrastavel({ ritual, selecionado, onSelecionar }: { ritual: RitualFicha; selecionado: boolean; onSelecionar: () => void }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: ritual.id })
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 2 : undefined,
  }
  return (
    <CardRitual
      ref={setNodeRef}
      ritual={ritual}
      selecionado={selecionado}
      arrastando={isDragging}
      style={style}
      {...attributes}
      {...listeners}
      role="option"
      tabIndex={0}
      onClick={onSelecionar}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelecionar()
        }
      }}
    />
  )
}
