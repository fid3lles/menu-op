import { BarraDePincel } from '@/components/BarraDePincel'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import type { FonteHabilidade, HabilidadeFicha } from '@/types/habilidades'
import { CustoPe, LinhaHabilidade } from './LinhaHabilidade'
import { FONTES, NOME_GRUPO, custoAtual } from './regras'

interface Props {
  habilidades: HabilidadeFicha[]
  nex: number
  /** Subtítulo de cada grupo (nome da origem, da classe, da trilha). */
  subtitulos: Partial<Record<FonteHabilidade, string>>
  selecionado: string | null
  onSelecionar: (id: string) => void
  onAdicionar: () => void
}

function detalheDe(h: HabilidadeFicha) {
  if (h.nexGanho) return `NEX ${h.nexGanho}%${h.auto ? ' · automática' : ''}`
  return h.auto ? 'Automática' : undefined
}

/** Lista de habilidades agrupada pela fonte; só a lista rola e "Adicionar poder" fica fixo embaixo. */
export function ListaHabilidades({ habilidades, nex, subtitulos, selecionado, onSelecionar, onAdicionar }: Props) {
  const barra = useBarraDePincel()
  return (
    <section className="op-inventario op-habs" aria-label="Lista de habilidades">
      <div className="corpo">
        <ul className="op-hab-lista" ref={barra.lista} role="listbox" aria-label="Habilidades">
          {habilidades.length ? (
            FONTES.map((f) => {
              const grupo = habilidades.filter((h) => h.fonte === f)
              if (!grupo.length) return null
              return [
                <li key={`g-${f}`} className="op-hab-grupo" role="presentation">
                  {NOME_GRUPO[f]}
                  {subtitulos[f] && <small>{subtitulos[f]}</small>}
                </li>,
                ...grupo.map((h) => (
                  <LinhaHabilidade
                    key={h.id}
                    habilidade={h}
                    detalhe={detalheDe(h)}
                    selecionado={h.id === selecionado}
                    tabIndex={0}
                    fim={<CustoPe pe={custoAtual(h, nex)} />}
                    onClick={() => onSelecionar(h.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onSelecionar(h.id)
                      }
                    }}
                  />
                )),
              ]
            })
          ) : (
            <li className="op-hab-vazia">Nenhuma habilidade.</li>
          )}
        </ul>
        <BarraDePincel barra={barra} />
      </div>
      <button className="op-add" onClick={onAdicionar}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Adicionar poder
      </button>
    </section>
  )
}
