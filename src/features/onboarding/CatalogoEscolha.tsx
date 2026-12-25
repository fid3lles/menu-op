import { useRef, useState, type ReactNode } from 'react'
import { BarraDePincel } from '@/components/BarraDePincel'
import { normalizar } from '@/data/itens'
import { useBarraDePincel } from '@/lib/useBarraDePincel'
import { useFadeNasRolagens } from '@/lib/useFadeNasRolagens'
import type { HabilidadeFicha } from '@/types/habilidades'

export interface ItemEscolha {
  id: string
  linha: Pick<HabilidadeFicha, 'nome' | 'fonte' | 'elemento'>
  /** Linha pequena sob o nome ("Requer Int 2", poderes da trilha…). */
  detalhe?: string
  /** O `detalhe` em vermelho (ex.: pré-requisito que falta). */
  alerta?: boolean
  /** Motivo de não poder escolher ("Já escolhido"); sem ele, o item está livre. */
  bloqueio?: string
  /** Título de grupo (aparece quando muda de um item para o outro); sem ele, vale o `cabecalho`. */
  grupo?: string
}

interface Props {
  titulo: string
  busca: string
  itens: ItemEscolha[]
  /** Id do item escolhido na vaga (marcado com ✓). */
  escolhido: string | null
  onEscolher: (id: string) => void
  /** Painel da direita para o item em prévia, com o botão de escolher em `acoes`. */
  detalhes: (id: string | null, acoes: ReactNode) => ReactNode
  /** Conteúdo no lugar dos detalhes (complemento de um poder escolhido). */
  substituto?: ReactNode
  /** Some o substituto quando outro item entra em prévia. */
  onPrevia?: (id: string) => void
  info: ReactNode
  /** Cabeçalho da lista (título e um detalhe pequeno), para os itens sem grupo. */
  cabecalho: { titulo: string; detalhe?: string }
  /**
   * Com ele, o painel da direita fica sem botão e o do rodapé (com este texto, ex.: "Escolher
   * trilha") escolhe o item em prévia; sem ele, o rodapé tem só o "Pronto".
   */
  escolherNoRodape?: string
  onFechar: () => void
}

const MAIS = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
)

/**
 * Pop-up de escolha da criação (trilha, poder de classe), no molde dos catálogos da ficha:
 * pesquisa no topo, um item por linha à esquerda, detalhes do item em prévia à direita.
 */
export function CatalogoEscolha({ titulo, busca: rotuloBusca, itens, escolhido, onEscolher, detalhes, substituto, onPrevia, info, cabecalho, escolherNoRodape, onFechar }: Props) {
  const [busca, setBusca] = useState('')
  const [previa, setPrevia] = useState<string | null>(escolhido)
  const barra = useBarraDePincel()
  // Fade em cima/embaixo da lista e do painel da direita (detalhes ou complemento).
  const raiz = useRef<HTMLDivElement>(null)
  useFadeNasRolagens(raiz, '.op-hab-lista, .op-detalhes > .rolar')
  const q = normalizar(busca)
  const lista = itens.filter((i) => !q || normalizar(i.linha.nome).includes(q))
  const itemPrevia = itens.find((i) => i.id === previa) ?? null

  function verPrevia(id: string) {
    setPrevia(previa === id && !substituto ? null : id)
    onPrevia?.(id)
  }

  const linhas: ReactNode[] = []
  let grupo = ''
  for (const it of lista) {
    const g = it.grupo ?? cabecalho.titulo
    if (g !== grupo) {
      grupo = g
      linhas.push(
        <li key={`g-${g}`} className="op-hab-grupo" role="presentation">
          {g}
          {!it.grupo && cabecalho.detalhe && <small>{cabecalho.detalhe}</small>}
        </li>,
      )
    }
    const ja = escolhido === it.id
    const sel = previa === it.id
    linhas.push(
      <li
        key={it.id}
        className={`op-hab onb-linha${sel ? ' sel' : ''}${ja || it.bloqueio ? ' ja' : ''}${it.alerta ? ' alerta' : ''}`}
        role="option"
        aria-selected={sel}
        tabIndex={0}
        onClick={() => verPrevia(it.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault()
            verPrevia(it.id)
          }
        }}
      >
        <span className="nome">
          {it.linha.nome}
          {it.detalhe && <small>{it.detalhe}</small>}
        </span>
        <span className="marca-escolha" aria-label={ja ? 'Escolhido' : it.bloqueio}>
          {ja && (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          )}
        </span>
      </li>,
    )
  }

  const acoes =
    !escolherNoRodape &&
    itemPrevia &&
    (escolhido === itemPrevia.id || itemPrevia.bloqueio ? (
      <button className="op-btn2" disabled>
        {escolhido === itemPrevia.id ? 'Escolhido' : itemPrevia.bloqueio}
      </button>
    ) : (
      <button className="op-btn2 cheio" onClick={() => onEscolher(itemPrevia.id)}>
        {MAIS}
        Escolher
      </button>
    ))

  return (
    <div ref={raiz} className="op-modal op-catalogo op-catalogo-habs onb-cat-escolha on" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="op-modal-cab">
        <h2>{titulo}</h2>
        <label className="op-busca">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="6.5" />
            <path d="M16 16l4.5 4.5" />
          </svg>
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder={`${rotuloBusca}...`} autoComplete="off" aria-label={rotuloBusca} enterKeyHint="search" />
          {busca && (
            <button type="button" className="limpar-busca" aria-label="Apagar pesquisa" onPointerDown={(e) => e.preventDefault()} onClick={() => setBusca('')}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 7l10 10M17 7 7 17" />
              </svg>
            </button>
          )}
        </label>
        <button className="op-fechar" aria-label="Fechar" onClick={onFechar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <div className="op-modal-corpo">
        <section className="op-inventario op-habs" aria-label={titulo}>
          <div className="corpo">
            <ul className="op-hab-lista" ref={barra.lista} role="listbox" aria-label={titulo}>
              {lista.length ? linhas : <li className="op-sem-res">Nada encontrado com esse nome.</li>}
            </ul>
            <BarraDePincel barra={barra} />
          </div>
        </section>
        {substituto ?? detalhes(itemPrevia?.id ?? null, acoes)}
      </div>

      <div className="op-modal-rod">
        <div className="info">{info}</div>
        {escolherNoRodape ? (
          <button
            className="op-btn"
            disabled={!itemPrevia || !!itemPrevia.bloqueio}
            onClick={() => (itemPrevia!.id === escolhido ? onFechar() : onEscolher(itemPrevia!.id))}
          >
            {/* Item em prévia já é o escolhido (ex.: completando o Transcender): só fecha. */}
            {/* Bloqueado (poder que já tem em outro nível): o motivo no lugar do texto. */}
            {itemPrevia?.id === escolhido ? 'Pronto' : (itemPrevia?.bloqueio ?? escolherNoRodape)}
          </button>
        ) : (
          <button className="op-btn" onClick={onFechar}>
            Pronto
          </button>
        )}
      </div>
    </div>
  )
}
