import { useEffect, useMemo, useRef, useState } from 'react'
import { BarraDePincel } from '@/components/BarraDePincel'
import { CATALOGO_RITUAIS } from '@/data/catalogoRituais'
import { normalizar } from '@/data/itens'
import { CIRCULOS, ELEMENTOS_ESCOLHA, ELEMENTOS_RITUAL, LISTA_ELEMENTOS } from '@/data/rituais'
import { ChipsRolagem } from '@/features/inventario/ChipsRolagem'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import type { Circulo, ElementoRitual, RitualCatalogo, RitualFicha } from '@/types/rituais'
import { CardRitual } from './CardRitual'
import { DetalhesRitual } from './DetalhesRitual'
import { EscolhaElemento } from './EscolhaElemento'

interface Props {
  aberto: boolean
  /** Rituais que o personagem já conhece (marcados no catálogo, não se adicionam de novo). */
  conhecidos: RitualFicha[]
  dt: number
  onFechar: () => void
  onAdicionar: (ritual: RitualCatalogo, elemento?: ElementoRitual) => void
  /** Tira dos rituais conhecidos todas as cópias deste ritual do catálogo. */
  onRemover: (ritual: RitualCatalogo) => void
  onCriar: () => void
}

interface Filtros {
  busca: string
  el: ElementoRitual[]
  circ: Circulo[]
}
const SEM_FILTRO: Filtros = { busca: '', el: [], circ: [] }

/** Ordem padrão: por círculo e, dentro do círculo, por nome. */
const ORDENADO = [...CATALOGO_RITUAIS].sort((a, b) => a.circulo - b.circulo || a.nome.localeCompare(b.nome, 'pt'))

const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v])

/** Pop-up "Catálogo de rituais": pesquisa, filtros de elemento e círculo, cards com "+" e prévia. */
export function CatalogoRituais({ aberto, conhecidos, dt, onFechar, onAdicionar, onRemover, onCriar }: Props) {
  const [f, setF] = useState<Filtros>(SEM_FILTRO)
  const [previa, setPrevia] = useState<string | null>(null)
  /** Ritual de elemento à escolha esperando o jogador escolher o elemento. */
  const [escolhendo, setEscolhendo] = useState<string | null>(null)
  /** Último adicionado: o ✓ dele aparece com animação e, depois, vira o × vermelho de remover. */
  const [recente, setRecente] = useState<string | null>(null)
  const timerRecente = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timerRecente.current), [])
  const busca = useRef<HTMLInputElement>(null)
  const barra = useBarraDePincel()

  /** Elementos já aprendidos de cada ritual do catálogo (Amaldiçoar Arma pode ter vários). */
  const aprendidos = useMemo(() => {
    const m = new Map<string, Set<ElementoRitual>>()
    for (const r of conhecidos) {
      if (!r.catalogoId) continue
      if (!m.has(r.catalogoId)) m.set(r.catalogoId, new Set())
      m.get(r.catalogoId)!.add(r.elemento)
    }
    return m
  }, [conhecidos])

  /** Elementos que ainda dá para aprender num ritual à escolha. */
  const livres = (c: RitualCatalogo) => ELEMENTOS_ESCOLHA.filter((el) => !aprendidos.get(c.catalogoId)?.has(el))
  const conhecido = (c: RitualCatalogo) => (c.elementoEscolhido ? livres(c).length === 0 : aprendidos.has(c.catalogoId))

  const resultado = useMemo(() => {
    const q = normalizar(f.busca)
    return ORDENADO.filter((c) => {
      if (q && !normalizar(c.nome).includes(q)) return false
      // Ritual à escolha entra em qualquer elemento que ele pode ter (não no Medo).
      if (f.el.length && !(c.elementoEscolhido ? f.el.some((e) => e !== 'medo') : f.el.includes(c.elemento))) return false
      if (f.circ.length && !f.circ.includes(c.circulo)) return false
      return true
    })
  }, [f])

  const itemPrevia = previa ? (CATALOGO_RITUAIS.find((c) => c.catalogoId === previa) ?? null) : null
  const ritualEscolhendo = escolhendo ? (CATALOGO_RITUAIS.find((c) => c.catalogoId === escolhendo) ?? null) : null
  const limpar = () => setF(SEM_FILTRO)

  function adicionar(c: RitualCatalogo, elemento?: ElementoRitual) {
    if (conhecido(c)) return
    if (c.elementoEscolhido && !elemento) {
      setPrevia(c.catalogoId)
      setEscolhendo(c.catalogoId)
      return
    }
    onAdicionar(c, elemento)
    setEscolhendo(null)
    setRecente(c.catalogoId)
    clearTimeout(timerRecente.current)
    timerRecente.current = setTimeout(() => setRecente(null), 1200)
  }

  /** Chip de filtro igual ao do catálogo de itens: o ativo fica com o fundo claro. */
  const chip = (texto: string, ligado: boolean, onClick: () => void) => (
    <button key={texto} className={`op-chip${ligado ? ' on' : ''}`} aria-pressed={ligado} onClick={onClick}>
      {texto}
    </button>
  )

  const botaoPrevia =
    itemPrevia &&
    (conhecido(itemPrevia) ? (
      <button className="op-btn2" disabled>
        Já conhecido
      </button>
    ) : (
      <button
        className="op-btn2 cheio"
        aria-label="Adicionar aos meus rituais"
        title="Adicionar aos meus rituais"
        onClick={() => adicionar(itemPrevia)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        Adicionar
      </button>
    ))

  return (
    <div
      className={`op-modal op-catalogo op-catalogo-rituais${aberto ? ' on' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Catálogo de rituais"
      aria-hidden={!aberto}
    >
      <div className="op-modal-cab">
        <h2>Catálogo de rituais</h2>
        <label className="op-busca">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <input
            ref={busca}
            value={f.busca}
            onChange={(e) => setF({ ...f, busca: e.target.value })}
            placeholder="Pesquisar ritual..."
            autoComplete="off"
            aria-label="Pesquisar ritual"
            enterKeyHint="search"
          />
          {f.busca && (
            <button
              type="button"
              className="limpar-busca"
              aria-label="Apagar pesquisa"
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => {
                setF({ ...f, busca: '' })
                busca.current?.focus({ preventScroll: true })
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 7l10 10M17 7 7 17" />
              </svg>
            </button>
          )}
        </label>
        <button className="op-fechar" aria-label="Fechar catálogo" onClick={onFechar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div className="op-filtros">
        <span className="rot">Elemento</span>
        <ChipsRolagem className="tipos" aria-label="Elemento">
          {/* "Todos" = nenhum elemento marcado; marcar um elemento tira o "Todos". */}
          {chip('Todos', !f.el.length, () => setF({ ...f, el: [] }))}
          {LISTA_ELEMENTOS.map((el) => chip(ELEMENTOS_RITUAL[el], f.el.includes(el), () => setF({ ...f, el: alternar(f.el, el) })))}
        </ChipsRolagem>
        <span className="sep" aria-hidden="true" />
        <span className="rot">Círculo</span>
        <ChipsRolagem className="cats" aria-label="Círculo">
          {CIRCULOS.map((c) => chip(`${c}º`, f.circ.includes(c), () => setF({ ...f, circ: alternar(f.circ, c) })))}
        </ChipsRolagem>
      </div>

      <div className="op-modal-corpo">
        <section className="op-inventario" aria-label="Rituais do catálogo">
          <div className="corpo">
            <ul className="op-grade-rituais" ref={barra.lista} role="listbox" aria-label="Rituais do catálogo">
              {resultado.length ? (
                resultado.map((c) => {
                  const ja = conhecido(c)
                  const novo = recente === c.catalogoId
                  return (
                    <CardRitual
                      key={c.catalogoId}
                      ritual={c}
                      aEscolha={c.elementoEscolhido}
                      ja={ja}
                      className={novo ? 'novo' : ''}
                      selecionado={previa === c.catalogoId}
                      tabIndex={0}
                      onClick={() => {
                        setEscolhendo(null)
                        setPrevia(previa === c.catalogoId ? null : c.catalogoId)
                      }}
                      onKeyDown={(e) => {
                        if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
                          e.preventDefault()
                          setEscolhendo(null)
                          setPrevia(previa === c.catalogoId ? null : c.catalogoId)
                        }
                      }}
                      canto={
                        ja ? (
                          novo ? (
                            <span className="conhecido novo" title="Conhecido" aria-label={`${c.nome} adicionado`}>
                              <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M5 12.5l4.5 4.5L19 7.5" />
                              </svg>
                            </span>
                          ) : (
                            <button
                              className="remover"
                              title="Remover dos meus rituais"
                              aria-label={`Remover ${c.nome} dos meus rituais`}
                              onClick={(e) => {
                                e.stopPropagation()
                                onRemover(c)
                              }}
                            >
                              <svg viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M7 7l10 10M17 7 7 17" />
                              </svg>
                            </button>
                          )
                        ) : (
                          <button
                            className="mais"
                            aria-label={`Adicionar ${c.nome}`}
                            onClick={(e) => {
                              e.stopPropagation()
                              adicionar(c)
                            }}
                          >
                            <svg viewBox="0 0 24 24" aria-hidden="true">
                              <path d="M12 5v14M5 12h14" />
                            </svg>
                          </button>
                        )
                      }
                    />
                  )
                })
              ) : (
                <li className="op-grade-vazia op-sem-res">
                  Nenhum ritual encontrado.
                  <div>
                    <button className="op-link" onClick={limpar}>
                      Limpar filtros
                    </button>
                    <button className="op-link" onClick={onCriar}>
                      Criar ritual personalizado
                    </button>
                  </div>
                </li>
              )}
            </ul>
            <BarraDePincel barra={barra} />
          </div>
        </section>
        <DetalhesRitual
          ritual={itemPrevia}
          aEscolha={itemPrevia?.elementoEscolhido}
          dt={dt}
          vazio="Toque num ritual para ver a prévia."
          acoes={botaoPrevia}
          substituto={
            ritualEscolhendo && (
              <EscolhaElemento
                nome={ritualEscolhendo.nome}
                disponiveis={livres(ritualEscolhendo)}
                onEscolher={(el) => adicionar(ritualEscolhendo, el)}
                onCancelar={() => setEscolhendo(null)}
              />
            )
          }
        />
      </div>

      <div className="op-modal-rod">
        <div className="info">
          <span>
            <b>{resultado.length}</b> {resultado.length === 1 ? 'ritual' : 'rituais'}
          </span>
          <button className="op-link" onClick={limpar}>
            Limpar filtros
          </button>
        </div>
        <button className="op-add" onClick={onCriar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Criar ritual personalizado
        </button>
      </div>
    </div>
  )
}
