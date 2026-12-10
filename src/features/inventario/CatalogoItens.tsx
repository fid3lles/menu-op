import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { BarraDePincel } from '@/components/BarraDePincel'
import { CATALOGO } from '@/data/catalogoItens'
import {
  ALCANCES,
  ELEMENTOS,
  EMPUNHADURAS,
  GRUPOS,
  PREFIXO_PERSONALIZADO,
  PROFICIENCIAS,
  ROMANO,
  TIPOS_ARMA,
  normalizar,
} from '@/data/itens'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import type { Elemento, GrupoItem, ItemCatalogo, ItemInventario } from '@/types/itens'
import { ChipsRolagem } from './ChipsRolagem'
import { DetalhesItem } from './DetalhesItem'
import { LinhaItem } from './LinhaItem'

interface Props {
  aberto: boolean
  onFechar: () => void
  onAdicionar: (item: ItemCatalogo) => void
  onCriar: () => void
  /** Itens criados pelo jogador; o filtro "Personalizados" só habilita se houver algum. */
  personalizados: ItemInventario[]
}

/** Filtros avançados: dependem do tipo de item escolhido. */
type ChaveAvancada = 'tipo' | 'prof' | 'emp' | 'alc' | 'dano' | 'el' | 'esp'

interface Filtros {
  grupo: GrupoItem | 'todos' | 'personalizado'
  busca: string
  cat: number[]
  avancados: Partial<Record<ChaveAvancada, string[]>>
}

const SEM_FILTRO: Filtros = { grupo: 'todos', busca: '', cat: [], avancados: {} }

/** Valor de cada filtro avançado num item do catálogo (undefined = não se aplica ao item). */
const VALOR: Record<ChaveAvancada, (c: ItemCatalogo) => string | undefined> = {
  tipo: (c) => c.arma?.tipo,
  prof: (c) => c.arma?.proficiencia,
  emp: (c) => c.arma?.empunhadura,
  alc: (c) => c.arma?.alcance,
  dano: (c) => c.tipoDano,
  el: (c) => c.elemento,
  esp: (c) => String(c.espacos),
}

const SECOES_AVANCADAS: { chave: ChaveAvancada; rotulo: string; nome: (v: string) => string }[] = [
  { chave: 'tipo', rotulo: 'Tipo de arma', nome: (v) => TIPOS_ARMA[v as keyof typeof TIPOS_ARMA] ?? v },
  { chave: 'prof', rotulo: 'Proficiência', nome: (v) => PROFICIENCIAS[v as keyof typeof PROFICIENCIAS] ?? v },
  { chave: 'emp', rotulo: 'Empunhadura', nome: (v) => EMPUNHADURAS[v as keyof typeof EMPUNHADURAS] ?? v },
  { chave: 'alc', rotulo: 'Alcance', nome: (v) => ALCANCES[v as keyof typeof ALCANCES] ?? v },
  { chave: 'dano', rotulo: 'Tipo de dano', nome: (v) => v },
  { chave: 'el', rotulo: 'Elemento', nome: (v) => v },
  { chave: 'esp', rotulo: 'Espaços', nome: (v) => v },
]

/** Seções de filtro avançado que fazem sentido para um tipo de item (pelo menos 2 opções nos dados). */
function secoesDo(grupo: GrupoItem) {
  const itens = CATALOGO.filter((c) => c.grupo === grupo)
  return SECOES_AVANCADAS.map((s) => {
    const valores = [...new Set(itens.map(VALOR[s.chave]).filter((v): v is string => !!v))]
    if (s.chave === 'esp') valores.sort((a, b) => Number(a) - Number(b))
    else if (s.chave === 'el') valores.sort((a, b) => Object.keys(ELEMENTOS).indexOf(a) - Object.keys(ELEMENTOS).indexOf(b))
    return { ...s, valores }
  }).filter((s) => s.valores.length >= 2)
}

/** Ordem padrão: por grupo e, dentro do grupo, por categoria e nome. */
const ORDENADO = [...CATALOGO].sort(
  (a, b) =>
    GRUPOS.findIndex((g) => g.id === a.grupo) - GRUPOS.findIndex((g) => g.id === b.grupo) ||
    a.categoria - b.categoria ||
    a.nome.localeCompare(b.nome, 'pt'),
)

/** O catálogo usa o mesmo componente de linha/detalhes; o id do item é o do catálogo. */
const comoItem = (c: ItemCatalogo): ItemInventario => ({ melhorias: [], ...c, id: c.catalogoId })

const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v])

/** "+" da linha do catálogo: ao adicionar, vira um check animado por um instante e volta ao normal. */
function BotaoAdicionar({ nome, onAdicionar }: { nome: string; onAdicionar: () => void }) {
  const [feito, setFeito] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return (
    <button
      className={`mais${feito ? ' feito' : ''}`}
      aria-label={feito ? `${nome} adicionado` : `Adicionar ${nome}`}
      onClick={(e) => {
        e.stopPropagation()
        onAdicionar()
        setFeito(true)
        clearTimeout(timer.current)
        timer.current = setTimeout(() => setFeito(false), 1200)
      }}
    >
      {feito ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" key="check">
          <path className="check" d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" key="mais">
          <path d="M12 5v14M5 12h14" />
        </svg>
      )}
    </button>
  )
}

/** Pop-up "Catálogo de itens": pesquisa, filtros em chips, lista com "+" e prévia (I-09). */
export function CatalogoItens({ aberto, onFechar, onAdicionar, onCriar, personalizados }: Props) {
  const [f, setF] = useState<Filtros>(SEM_FILTRO)
  const [previa, setPrevia] = useState<string | null>(null)
  const [avancadoAberto, setAvancadoAberto] = useState(false)
  const avancado = useRef<HTMLDivElement>(null)
  const busca = useRef<HTMLInputElement>(null)
  const barra = useBarraDePincel()

  // Painel de filtro avançado fecha ao tocar fora dele.
  useEffect(() => {
    if (!avancadoAberto) return
    const fora = (e: PointerEvent) => {
      if (!avancado.current?.contains(e.target as Node)) setAvancadoAberto(false)
    }
    document.addEventListener('pointerdown', fora)
    return () => document.removeEventListener('pointerdown', fora)
  }, [avancadoAberto])

  // Personalizados entram no catálogo com o catalogoId "pers:<id do molde>" (as melhorias vão junto).
  const pers = useMemo(
    () =>
      personalizados
        .map((p): ItemCatalogo => ({ ...p, catalogoId: PREFIXO_PERSONALIZADO + p.id }))
        .sort((a, b) => a.nome.localeCompare(b.nome, 'pt')),
    [personalizados],
  )

  const resultado = useMemo(() => {
    const q = normalizar(f.busca)
    const fonte = f.grupo === 'personalizado' ? pers : ORDENADO
    return fonte.filter((c) => {
      if (f.grupo !== 'todos' && f.grupo !== 'personalizado' && c.grupo !== f.grupo) return false
      if (q && !normalizar(c.nome).includes(q)) return false
      if (f.cat.length && !f.cat.includes(c.categoria)) return false
      for (const [chave, sel] of Object.entries(f.avancados) as [ChaveAvancada, string[]][]) {
        if (sel.length && !sel.includes(VALOR[chave](c) ?? '')) return false
      }
      return true
    })
  }, [f, pers])

  const itemPrevia = previa ? (CATALOGO.find((c) => c.catalogoId === previa) ?? pers.find((c) => c.catalogoId === previa) ?? null) : null
  const limpar = () => setF(SEM_FILTRO)

  const chip = (texto: string, ligado: boolean, onClick: () => void, extra?: { el?: Elemento; desabilitado?: string }) => (
    <button
      key={texto}
      className={`op-chip${extra?.el ? ' el' : ''}${ligado ? ' on' : ''}`}
      aria-pressed={ligado}
      disabled={!!extra?.desabilitado}
      title={extra?.desabilitado}
      style={extra?.el ? ({ '--c': `var(${ELEMENTOS[extra.el]})` } as CSSProperties) : undefined}
      onClick={onClick}
    >
      {texto}
    </button>
  )

  const escolherGrupo = (grupo: Filtros['grupo']) => {
    setF({ ...f, grupo, avancados: {} })
    if (grupo === 'todos' || grupo === 'personalizado') setAvancadoAberto(false)
  }
  const semAvancado = f.grupo === 'todos' || f.grupo === 'personalizado'
  const secoes = f.grupo === 'todos' || f.grupo === 'personalizado' ? [] : secoesDo(f.grupo)
  const qtdAvancados = Object.values(f.avancados).reduce((n, l) => n + l.length, 0)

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
          {f.busca && (
            <button
              type="button"
              className="limpar-busca"
              aria-label="Apagar pesquisa"
              // Não tira o foco do campo ao tocar no X.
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
        <ChipsRolagem className="tipos" aria-label="Tipo de item">
          {chip('Todos', f.grupo === 'todos', () => escolherGrupo('todos'))}
          {chip('Personalizados', f.grupo === 'personalizado', () => escolherGrupo('personalizado'), {
            desabilitado: pers.length ? undefined : 'Você ainda não criou nenhum item',
          })}
          {GRUPOS.map((g) => chip(g.plural, f.grupo === g.id, () => escolherGrupo(g.id)))}
        </ChipsRolagem>
        <span className="sep" aria-hidden="true" />
        <span className="rot">Cat.</span>
        <ChipsRolagem className="cats" aria-label="Categoria">
          {ROMANO.map((r, c) => chip(r, f.cat.includes(c), () => setF({ ...f, cat: alternar(f.cat, c) })))}
        </ChipsRolagem>

        <div
          className="op-filtro-av"
          ref={avancado}
          onKeyDown={(e) => {
            // Esc fecha só o painel, não o catálogo.
            if (e.key !== 'Escape' || !avancadoAberto) return
            e.stopPropagation()
            setAvancadoAberto(false)
          }}
        >
          <button
            className={`op-btn-filtro${avancadoAberto ? ' on' : ''}`}
            disabled={semAvancado}
            aria-expanded={avancadoAberto}
            aria-haspopup="dialog"
            aria-label={qtdAvancados ? `Filtro avançado (${qtdAvancados} ativos)` : 'Filtro avançado'}
            title={semAvancado ? 'Escolha um tipo de item para usar o filtro avançado' : 'Filtro avançado'}
            onClick={() => setAvancadoAberto(!avancadoAberto)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 6h16M7 12h10M10 18h4" />
            </svg>
            {qtdAvancados > 0 && <b>{qtdAvancados}</b>}
          </button>
          {avancadoAberto && !semAvancado && (
            <div className="op-painel-av" role="dialog" aria-label="Filtro avançado">
              <div className="cab">
                <span>Filtro avançado · {GRUPOS.find((g) => g.id === f.grupo)?.plural}</span>
                {qtdAvancados > 0 && (
                  <button className="op-link" onClick={() => setF({ ...f, avancados: {} })}>
                    Limpar
                  </button>
                )}
              </div>
              {secoes.length ? (
                secoes.map((sec) => {
                  const sel = f.avancados[sec.chave] ?? []
                  return (
                    <div className="secao" key={sec.chave}>
                      <span className="rot">{sec.rotulo}</span>
                      <div className="op-chips">
                        {sec.valores.map((v) =>
                          chip(
                            sec.nome(v),
                            sel.includes(v),
                            () => setF({ ...f, avancados: { ...f.avancados, [sec.chave]: alternar(sel, v) } }),
                            sec.chave === 'el' ? { el: v as Elemento } : undefined,
                          ),
                        )}
                      </div>
                    </div>
                  )
                })
              ) : (
                <p className="vazio">Não há outros filtros para este tipo de item.</p>
              )}
            </div>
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
                        fim={<BotaoAdicionar nome={c.nome} onAdicionar={() => onAdicionar(c)} />}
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
          acoesFlutuantes
          acoes={
            itemPrevia && (
              <button
                className="op-btn2 cheio"
                aria-label="Adicionar ao inventário"
                title="Adicionar ao inventário"
                onClick={() => onAdicionar(itemPrevia)}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 5v14M5 12h14" />
                </svg>
                Adicionar
              </button>
            )
          }
        />
      </div>

      <div className="op-modal-rod">
        <div className="info">
          <span>
            <b>{resultado.length}</b> {resultado.length === 1 ? 'item' : 'itens'}
          </span>
          <button className="op-link" onClick={limpar}>
            Limpar filtros
          </button>
        </div>
        <button className="op-add" onClick={onCriar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Criar item personalizado
        </button>
      </div>
    </div>
  )
}
