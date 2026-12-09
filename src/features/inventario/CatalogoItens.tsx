import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { BarraDePincel } from '@/components/BarraDePincel'
import { CATALOGO } from '@/data/catalogoItens'
import {
  ELEMENTOS,
  EMPUNHADURAS,
  GRUPOS,
  PROFICIENCIAS,
  ROMANO,
  TIPOS_ARMA,
  normalizar,
} from '@/data/itens'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import type { Elemento, GrupoItem, ItemCatalogo, ItemInventario } from '@/types/itens'
import { DetalhesItem } from './DetalhesItem'
import { LinhaItem } from './LinhaItem'

interface Props {
  aberto: boolean
  onFechar: () => void
  onAdicionar: (item: ItemCatalogo) => void
  onCriar: () => void
}

interface Filtros {
  grupo: GrupoItem | 'todos'
  busca: string
  cat: number[]
  tipo: string[]
  prof: string[]
  emp: string[]
  el: string[]
}

const SEM_FILTRO: Filtros = { grupo: 'todos', busca: '', cat: [], tipo: [], prof: [], emp: [], el: [] }

/** Ordem padrão: por grupo e, dentro do grupo, por categoria e nome. */
const ORDENADO = [...CATALOGO].sort(
  (a, b) =>
    GRUPOS.findIndex((g) => g.id === a.grupo) - GRUPOS.findIndex((g) => g.id === b.grupo) ||
    a.categoria - b.categoria ||
    a.nome.localeCompare(b.nome, 'pt'),
)

/** O catálogo usa o mesmo componente de linha/detalhes; o id do item é o do catálogo. */
const comoItem = (c: ItemCatalogo): ItemInventario => ({ ...c, id: c.catalogoId, melhorias: [] })

const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v])

/** Pop-up "Catálogo de itens": pesquisa, filtros em chips, lista com "+" e prévia (I-09). */
export function CatalogoItens({ aberto, onFechar, onAdicionar, onCriar }: Props) {
  const [f, setF] = useState<Filtros>(SEM_FILTRO)
  const [previa, setPrevia] = useState<string | null>(null)
  const busca = useRef<HTMLInputElement>(null)
  const barra = useBarraDePincel()

  useEffect(() => {
    if (!aberto) return
    const t = setTimeout(() => busca.current?.focus({ preventScroll: true }), 60)
    return () => clearTimeout(t)
  }, [aberto])

  const resultado = useMemo(() => {
    const q = normalizar(f.busca)
    return ORDENADO.filter((c) => {
      if (f.grupo !== 'todos' && c.grupo !== f.grupo) return false
      if (q && !normalizar(c.nome).includes(q)) return false
      if (f.cat.length && !f.cat.includes(c.categoria)) return false
      if (f.grupo === 'arma' && c.arma) {
        if (f.tipo.length && !f.tipo.includes(c.arma.tipo)) return false
        if (f.prof.length && !f.prof.includes(c.arma.proficiencia)) return false
        if (f.emp.length && !f.emp.includes(c.arma.empunhadura)) return false
      }
      if (f.grupo === 'amaldicoado' && f.el.length && !f.el.includes(c.elemento ?? '')) return false
      return true
    })
  }, [f])

  const itemPrevia = previa ? (CATALOGO.find((c) => c.catalogoId === previa) ?? null) : null
  const limpar = () => setF(SEM_FILTRO)

  const chip = (texto: string, ligado: boolean, onClick: () => void, extra?: { el?: Elemento }) => (
    <button
      key={texto}
      className={`op-chip${extra?.el ? ' el' : ''}${ligado ? ' on' : ''}`}
      aria-pressed={ligado}
      style={extra?.el ? ({ '--c': `var(${ELEMENTOS[extra.el]})` } as CSSProperties) : undefined}
      onClick={onClick}
    >
      {texto}
    </button>
  )

  const grupoChips = (rotulo: string, opcoes: Record<string, string>, chave: 'tipo' | 'prof' | 'emp'): ReactNode => (
    <Fragment key={chave}>
      <span className="sep" />
      <span className="rot">{rotulo}</span>
      {Object.entries(opcoes).map(([k, nome]) =>
        chip(nome, f[chave].includes(k), () => setF({ ...f, [chave]: alternar(f[chave], k) })),
      )}
    </Fragment>
  )

  return (
    <div
      className={`op-modal op-catalogo${aberto ? ' on' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Catálogo de itens"
      aria-hidden={!aberto}
    >
      <div className="op-modal-cab">
        <h2>Catálogo de itens</h2>
        <label className="op-busca">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <input
            ref={busca}
            value={f.busca}
            onChange={(e) => setF({ ...f, busca: e.target.value })}
            placeholder="Pesquisar item..."
            autoComplete="off"
            aria-label="Pesquisar item"
            enterKeyHint="search"
          />
        </label>
        <button className="op-fechar" aria-label="Fechar catálogo" onClick={onFechar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div className="op-filtros">
        <div className="op-chips">
          {chip('Todos', f.grupo === 'todos', () => setF({ ...f, grupo: 'todos', tipo: [], prof: [], emp: [], el: [] }))}
          {GRUPOS.map((g) => chip(g.plural, f.grupo === g.id, () => setF({ ...f, grupo: g.id, tipo: [], prof: [], emp: [], el: [] })))}
        </div>
        <div className="op-chips">
          <span className="rot">Cat.</span>
          {ROMANO.map((r, c) => chip(r, f.cat.includes(c), () => setF({ ...f, cat: alternar(f.cat, c) })))}
          {f.grupo === 'arma' && [
            grupoChips('Tipo', TIPOS_ARMA, 'tipo'),
            grupoChips('Prof.', PROFICIENCIAS, 'prof'),
            grupoChips('Emp.', EMPUNHADURAS, 'emp'),
          ]}
          {f.grupo === 'amaldicoado' && (
            <>
              <span className="sep" />
              <span className="rot">Elemento</span>
              {(Object.keys(ELEMENTOS) as Elemento[]).map((el) =>
                chip(el, f.el.includes(el), () => setF({ ...f, el: alternar(f.el, el) }), { el }),
              )}
            </>
          )}
        </div>
      </div>

      <div className="op-modal-corpo">
        <section className="op-inventario" aria-label="Itens do catálogo">
          <div className="op-itens-cab" aria-hidden="true">
            <span />
            <span>Item</span>
            <span>Dano/Cat.</span>
            <span>Crít.</span>
            <span>Esp.</span>
            <span />
          </div>
          <div className="corpo">
            <ul className="lista" ref={barra.lista} role="listbox" aria-label="Itens do catálogo">
              {resultado.length ? (
                resultado.map((c, i) => {
                  const cabecalho = f.grupo === 'todos' && c.grupo !== resultado[i - 1]?.grupo
                  return (
                    <Fragment key={c.catalogoId}>
                      {cabecalho && <li className="op-cat-grupo">{GRUPOS.find((g) => g.id === c.grupo)?.plural}</li>}
                      <LinhaItem
                        item={comoItem(c)}
                        selecionado={previa === c.catalogoId}
                        tabIndex={0}
                        onClick={() => setPrevia(previa === c.catalogoId ? null : c.catalogoId)}
                        onKeyDown={(e) => {
                          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault()
                            setPrevia(previa === c.catalogoId ? null : c.catalogoId)
                          }
                        }}
                        fim={
                          <button
                            className="mais"
                            aria-label={`Adicionar ${c.nome}`}
                            onClick={(e) => {
                              e.stopPropagation()
                              onAdicionar(c)
                            }}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M12 5v14M5 12h14" />
                            </svg>
                          </button>
                        }
                      />
                    </Fragment>
                  )
                })
              ) : (
                <li className="op-sem-res">
                  Nenhum item encontrado.
                  <div>
                    <button className="op-link" onClick={limpar}>
                      Limpar filtros
                    </button>
                    <button className="op-link" onClick={onCriar}>
                      Criar item personalizado
                    </button>
                  </div>
                </li>
              )}
            </ul>
            <BarraDePincel barra={barra} />
          </div>
        </section>
        <DetalhesItem
          item={itemPrevia && comoItem(itemPrevia)}
          vazio="Toque num item para ver a prévia."
          acoes={
            itemPrevia && (
              <button className="op-btn2 cheio" style={{ flex: 1 }} onClick={() => onAdicionar(itemPrevia)}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Adicionar ao inventário
              </button>
            )
          }
        />
      </div>

      <div className="op-modal-rod">
        <span>
          <b>{resultado.length}</b> {resultado.length === 1 ? 'item' : 'itens'}
        </span>
        <button className="op-link" onClick={limpar}>
          Limpar filtros
        </button>
        <button className="op-btn2" onClick={onCriar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Criar item personalizado
        </button>
      </div>
    </div>
  )
}
