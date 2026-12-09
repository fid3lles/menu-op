import { useRef, type CSSProperties } from 'react'
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
  type Modifier,
} from '@dnd-kit/core'
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { BarraDePincel } from '@/components/BarraDePincel'
import { capacidadeCarga, espacosUsados } from '@/data/itens'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import type { ItemInventario } from '@/types/itens'
import { LinhaItem } from './LinhaItem'

interface Props {
  itens: ItemInventario[]
  forca: number
  selecionado: string | null
  onSelecionar: (id: string) => void
  onReordenar: (itens: ItemInventario[]) => void
  onAdicionar: () => void
}

/** Arrastar só na vertical. */
const soVertical: Modifier = ({ transform }) => ({ ...transform, x: 0 })

/** Lista de itens: faixa + carga, colunas, linhas roláveis e "Adicionar item" fixo embaixo. */
export function ListaInventario({ itens, forca, selecionado, onSelecionar, onReordenar, onAdicionar }: Props) {
  const barra = useBarraDePincel()
  const arrastou = useRef(false)
  // Toque longo (350 ms) começa a arrastar; mexer antes disso rola a lista normalmente.
  const sensores = useSensors(useSensor(PointerSensor, { activationConstraint: { delay: 350, tolerance: 6 } }))

  function soltar(e: DragEndEvent) {
    setTimeout(() => (arrastou.current = false), 0)
    const { active, over } = e
    if (!over || active.id === over.id) return
    const de = itens.findIndex((i) => i.id === active.id)
    const para = itens.findIndex((i) => i.id === over.id)
    onReordenar(arrayMove(itens, de, para))
  }

  return (
    <section className="op-inventario" aria-label="Inventário">
      <div className="topo">
        <div className="op-faixa">Inventário</div>
        <Carga usados={espacosUsados(itens)} capacidade={capacidadeCarga(forca)} />
      </div>
      <div className="op-itens-cab" aria-hidden="true">
        <span />
        <span>Item</span>
        <span>Dano/Cat.</span>
        <span>Crít.</span>
        <span>Esp.</span>
      </div>
      <div className="corpo">
        <DndContext
          sensors={sensores}
          collisionDetection={closestCenter}
          modifiers={[soVertical]}
          onDragStart={() => {
            arrastou.current = true
            navigator.vibrate?.(10)
          }}
          onDragEnd={soltar}
          onDragCancel={() => (arrastou.current = false)}
        >
          <SortableContext items={itens.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            <ul className="lista" ref={barra.lista} role="listbox" aria-label="Itens">
              {itens.length ? (
                itens.map((item) => (
                  <LinhaArrastavel
                    key={item.id}
                    item={item}
                    selecionado={item.id === selecionado}
                    onSelecionar={() => !arrastou.current && onSelecionar(item.id)}
                  />
                ))
              ) : (
                <li className="vazia">Nenhum item carregado.</li>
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
        Adicionar item
      </button>
    </section>
  )
}

function LinhaArrastavel({ item, selecionado, onSelecionar }: { item: ItemInventario; selecionado: boolean; onSelecionar: () => void }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: item.id })
  const style: CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 2 : undefined,
    touchAction: 'pan-y',
  }
  return (
    <LinhaItem
      ref={setNodeRef}
      item={item}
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

/** Indicador de carga (IN-02): a barra cheia é o dobro da capacidade, então a metade é o limite. */
function Carga({ usados, capacidade }: { usados: number; capacidade: number }) {
  const sobre = usados > capacidade && usados <= capacidade * 2
  const maximo = usados > capacidade * 2
  return (
    <div
      className={`op-carga${sobre ? ' sobre' : ''}${maximo ? ' maximo' : ''}`}
      title={usados > capacidade ? '–5 Defesa · –5 perícias com carga · –3 m de deslocamento' : 'Capacidade: 5 × Força'}
    >
      <span className="num">
        {usados}/{capacidade}
        <small>espaços</small>
      </span>
      {/* Os dois textos ocupam a mesma célula: o selo tem sempre a largura do mais comprido. */}
      <span className="aviso" aria-live="polite">
        <span className={sobre ? 'on' : undefined}>Sobrecarregado</span>
        <span className={maximo ? 'on' : undefined}>Acima do máximo</span>
      </span>
      <div className="barra">
        <i className={maximo ? 'max' : undefined} style={{ width: `${Math.min(100, (usados / capacidade) * 100)}%` }} />
      </div>
      <span className="dica" aria-hidden={!sobre && !maximo}>
        –5 Defesa · –5 perícias c/ carga · –3 m
      </span>
    </div>
  )
}
