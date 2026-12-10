import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { BarraDePincel } from '@/components/BarraDePincel'
import type { Classe } from '@/data/catalogoHabilidades'
import { normalizar } from '@/data/itens'
import { ELEMENTOS_ESCOLHA, ELEMENTOS_RITUAL } from '@/data/rituais'
import { ChipsRolagem } from '@/features/inventario/ChipsRolagem'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import type { HabilidadeFicha, PoderCatalogo } from '@/types/habilidades'
import type { ElementoRitual } from '@/types/rituais'
import { DetalhesHabilidade } from './DetalhesHabilidade'
import { LinhaHabilidade } from './LinhaHabilidade'
import { catalogoPoderes } from './regras'

interface Props {
  aberto: boolean
  /** Classe da ficha: filtra os poderes de classe (sem classe reconhecida, mostra os das três). */
  classe?: Classe
  nex: number
  /** Habilidades escolhidas que já estão na ficha (marcadas com ✓/×). */
  escolhidas: HabilidadeFicha[]
  onFechar: () => void
  onAdicionar: (poder: PoderCatalogo) => void
  onRemover: (poder: PoderCatalogo) => void
  onCriar: () => void
}

type Tipo = 'classe' | 'paranormal'
interface Filtros {
  busca: string
  tipo: Tipo[]
  el: ElementoRitual[]
}
const SEM_FILTRO: Filtros = { busca: '', tipo: [], el: [] }

const alternar = <T,>(lista: T[], v: T) => (lista.includes(v) ? lista.filter((x) => x !== v) : [...lista, v])

const MAIS = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

/**
 * Pop-up "Catálogo de poderes" (TELA-HABILIDADES 3.1.1): poderes de classe e paranormais
 * (Transcender), com pesquisa, filtros de tipo e elemento, "+" em cada linha e prévia à direita.
 */
export function CatalogoHabilidades({ aberto, classe, nex, escolhidas, onFechar, onAdicionar, onRemover, onCriar }: Props) {
  const catalogo = useMemo(() => catalogoPoderes(classe), [classe])
  const [f, setF] = useState<Filtros>(SEM_FILTRO)
  const [previa, setPrevia] = useState<string | null>(null)
  /** Último adicionado: o ✓ aparece com animação e, depois, vira o × vermelho de remover. */
  const [recente, setRecente] = useState<string | null>(null)
  const timerRecente = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timerRecente.current), [])
  const busca = useRef<HTMLInputElement>(null)
  const barra = useBarraDePincel()

  const naFicha = useMemo(() => new Set(escolhidas.map((h) => h.catalogoId).filter(Boolean)), [escolhidas])
  const nomeClasse = classe ? `Poderes de ${classe.nome.toLowerCase()}` : 'Poderes de classe'
  const elementoLigado = !f.tipo.length || f.tipo.includes('paranormal')

  const resultado = useMemo(() => {
    const q = normalizar(f.busca)
    return catalogo.filter((c) => {
      if (q && !normalizar(c.nome).includes(q)) return false
      if (f.tipo.length && !f.tipo.includes(c.fonte as Tipo)) return false
      if (f.el.length && (c.fonte !== 'paranormal' || !c.elemento || !f.el.includes(c.elemento))) return false
      return true
    })
  }, [catalogo, f])

  const itemPrevia = previa ? (catalogo.find((c) => c.catalogoId === previa) ?? null) : null
  const limpar = () => setF(SEM_FILTRO)

  function adicionar(c: PoderCatalogo) {
    if (naFicha.has(c.catalogoId)) return
    onAdicionar(c)
    setRecente(c.catalogoId)
    clearTimeout(timerRecente.current)
    timerRecente.current = setTimeout(() => setRecente(null), 1200)
  }

  const chip = (texto: string, ligado: boolean, onClick: () => void, desligado?: boolean) => (
    <button key={texto} className={`op-chip${ligado ? ' on' : ''}`} aria-pressed={ligado} disabled={desligado} onClick={onClick}>
      {texto}
    </button>
  )

  /** Linhas agrupadas: um título por grupo (classe ou paranormais). */
  const linhas: ReactNode[] = []
  let grupo = ''
  for (const c of resultado) {
    const g = c.fonte === 'paranormal' ? 'Paranormais' : classe ? nomeClasse : `Poderes de ${c.subtitulo?.toLowerCase()}`
    if (g !== grupo) {
      grupo = g
      linhas.push(
        <li key={`g-${g}`} className="op-hab-grupo" role="presentation">
          {g}
          <small>{c.fonte === 'paranormal' ? 'via Transcender' : 'NEX 15/30/45/60/75/90%'}</small>
        </li>,
      )
    }
    const ja = naFicha.has(c.catalogoId)
    const novo = recente === c.catalogoId
    linhas.push(
      <LinhaHabilidade
        key={c.catalogoId}
        habilidade={c}
        detalhe={c.preRequisitos ? `Requer ${c.preRequisitos}` : undefined}
        selecionado={previa === c.catalogoId}
        className={ja ? 'ja' : ''}
        tabIndex={0}
        onClick={() => setPrevia(previa === c.catalogoId ? null : c.catalogoId)}
        onKeyDown={(e) => {
          if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            setPrevia(previa === c.catalogoId ? null : c.catalogoId)
          }
        }}
        fim={
          ja ? (
            novo ? (
              <span className="conhecido novo" title="Na ficha" aria-label={`${c.nome} adicionado`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
            ) : (
              <button
                className="remover"
                title="Remover da ficha"
                aria-label={`Remover ${c.nome} da ficha`}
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
              {MAIS}
            </button>
          )
        }
      />,
    )
  }

  const botaoPrevia =
    itemPrevia &&
    (naFicha.has(itemPrevia.catalogoId) ? (
      <button className="op-btn2" disabled>
        Na ficha
      </button>
    ) : (
      <button className="op-btn2 cheio" title="Adicionar à ficha" onClick={() => adicionar(itemPrevia)}>
        {MAIS}
        Adicionar
      </button>
    ))

  return (
    <div
      className={`op-modal op-catalogo op-catalogo-habs${aberto ? ' on' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Catálogo de poderes"
      aria-hidden={!aberto}
    >
      <div className="op-modal-cab">
        <h2>Catálogo de poderes</h2>
        <label className="op-busca">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <input
            ref={busca}
            value={f.busca}
            onChange={(e) => setF({ ...f, busca: e.target.value })}
            placeholder="Pesquisar poder..."
            autoComplete="off"
            aria-label="Pesquisar poder"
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
        <span className="rot">Tipo</span>
        <ChipsRolagem className="tipos" aria-label="Tipo">
          {chip('Todos', !f.tipo.length, () => setF({ ...f, tipo: [] }))}
          {chip(nomeClasse, f.tipo.includes('classe'), () => {
            const tipo = alternar(f.tipo, 'classe' as Tipo)
            // Só poderes de classe: o filtro de elemento não se aplica.
            setF({ ...f, tipo, el: tipo.length && !tipo.includes('paranormal') ? [] : f.el })
          })}
          {chip('Paranormais', f.tipo.includes('paranormal'), () => {
            const tipo = alternar(f.tipo, 'paranormal' as Tipo)
            setF({ ...f, tipo, el: tipo.length && !tipo.includes('paranormal') ? [] : f.el })
          })}
        </ChipsRolagem>
        <span className="sep" aria-hidden="true" />
        <span className="rot">Elemento</span>
        <ChipsRolagem className="cats" aria-label="Elemento">
          {chip('Todos', !f.el.length, () => setF({ ...f, el: [] }), !elementoLigado)}
          {ELEMENTOS_ESCOLHA.map((el) =>
            chip(ELEMENTOS_RITUAL[el], f.el.includes(el), () => setF({ ...f, el: alternar(f.el, el) }), !elementoLigado),
          )}
        </ChipsRolagem>
      </div>

      <div className="op-modal-corpo">
        <section className="op-inventario op-habs" aria-label="Poderes do catálogo">
          <div className="corpo">
            <ul className="op-hab-lista" ref={barra.lista} role="listbox" aria-label="Poderes do catálogo">
              {resultado.length ? (
                linhas
              ) : (
                <li className="op-sem-res">
                  Nenhum poder encontrado.
                  <div>
                    <button className="op-link" onClick={limpar}>
                      Limpar filtros
                    </button>
                    <button className="op-link" onClick={onCriar}>
                      Criar habilidade personalizada
                    </button>
                  </div>
                </li>
              )}
            </ul>
            <BarraDePincel barra={barra} />
          </div>
        </section>
        <DetalhesHabilidade habilidade={itemPrevia} nex={nex} previa vazio="Toque num poder para ver a prévia." acoes={botaoPrevia} />
      </div>

      <div className="op-modal-rod">
        <div className="info">
          <span>
            <b>{resultado.length}</b> {resultado.length === 1 ? 'poder' : 'poderes'}
          </span>
          <button className="op-link" onClick={limpar}>
            Limpar filtros
          </button>
        </div>
        <button className="op-add" onClick={onCriar}>
          {MAIS}
          Criar habilidade personalizada
        </button>
      </div>
    </div>
  )
}
