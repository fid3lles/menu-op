import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ALCANCES,
  ELEMENTOS,
  EMPUNHADURAS,
  GRUPOS,
  HABILIDADES_ARMA,
  MODIFICACOES,
  PROFICIENCIAS,
  ROMANO,
  TIPOS_ARMA,
  TIPOS_DANO,
  categoriaDe,
  normalizar,
} from '@/data/itens'
import type { Alcance, Elemento, Empunhadura, GrupoItem, ItemInventario, Proficiencia, TipoArma } from '@/types/itens'
import { ImagemItem } from './ImagemItem'

interface Props {
  /** Item sendo editado; `null` = novo item personalizado. */
  item: ItemInventario | null
  aberta: boolean
  /** Abrir já pedindo a confirmação de remover. */
  pedirRemocao?: boolean
  onSalvar: (item: ItemInventario, foto: File | null | 'remover') => void
  onRemover: (item: ItemInventario) => void
  onFechar: () => void
}

interface Rascunho {
  nome: string
  grupo: GrupoItem
  categoria: number
  categoriaManual: string
  espacos: string
  descricao: string
  dano: string
  tipoDano: string
  elemento: string
  tipo: TipoArma
  proficiencia: Proficiencia
  empunhadura: Empunhadura
  danoSecundario: string
  alcance: string
  criticoMargem: string
  criticoMult: string
  municao: string
  habilidades: string[]
  melhorias: { id?: string; nome: string; efeito: string }[]
}

function rascunhoDe(it: ItemInventario | null): Rascunho {
  const a = it?.arma
  return {
    nome: it?.nome ?? '',
    grupo: it?.grupo ?? 'acessorio',
    categoria: it?.categoria ?? 0,
    categoriaManual: it?.categoriaManual !== undefined ? String(it.categoriaManual) : '',
    espacos: String(it?.espacos ?? 1),
    descricao: it?.descricao ?? '',
    dano: it?.dano ?? '',
    tipoDano: it?.tipoDano ?? '',
    elemento: it?.elemento ?? '',
    tipo: a?.tipo ?? 'corpo_a_corpo',
    proficiencia: a?.proficiencia ?? 'simples',
    empunhadura: a?.empunhadura ?? 'uma_mao',
    danoSecundario: a?.danoSecundario ?? '',
    alcance: a?.alcance ?? '',
    criticoMargem: String(a?.criticoMargem ?? 20),
    criticoMult: String(a?.criticoMult ?? 2),
    municao: a?.municao ?? '',
    habilidades: a?.habilidades ?? [],
    melhorias: it?.melhorias.map((m) => ({ ...m })) ?? [],
  }
}

const inteiro = (s: string, padrao: number) => (Number.isFinite(parseInt(s, 10)) ? parseInt(s, 10) : padrao)

function itemDe(r: Rascunho, base: ItemInventario | null): ItemInventario {
  const arma = r.grupo === 'arma'
  const melhorias = r.melhorias
    .filter((m) => m.nome.trim())
    .map((m) => {
      const mod = MODIFICACOES.find((x) => normalizar(x.nome) === normalizar(m.nome))
      return { id: mod?.id, nome: m.nome.trim(), efeito: m.efeito.trim() || mod?.efeito || '' }
    })
  return {
    id: base?.id ?? crypto.randomUUID(),
    catalogoId: base?.catalogoId,
    imagemId: base?.imagemId,
    grupo: r.grupo,
    nome: r.nome.trim() || 'Item sem nome',
    descricao: r.descricao.trim() || undefined,
    categoria: r.categoria,
    categoriaManual: r.categoriaManual === '' ? undefined : Number(r.categoriaManual),
    espacos: Math.max(0, inteiro(r.espacos, 0)),
    melhorias,
    dano: r.dano.trim() || (arma ? '1d6' : undefined),
    tipoDano: r.tipoDano || undefined,
    elemento: r.grupo === 'amaldicoado' && r.elemento ? (r.elemento as Elemento) : undefined,
    arma: arma
      ? {
          tipo: r.tipo,
          proficiencia: r.proficiencia,
          empunhadura: r.empunhadura,
          danoSecundario: r.danoSecundario.trim() || undefined,
          criticoMargem: Math.min(20, Math.max(2, inteiro(r.criticoMargem, 20))),
          criticoMult: Math.min(10, Math.max(2, inteiro(r.criticoMult, 2))),
          alcance: (r.alcance || undefined) as Alcance | undefined,
          municao: r.municao.trim() || undefined,
          habilidades: r.habilidades.length ? r.habilidades : undefined,
        }
      : undefined,
  }
}

function Segmentado<T extends string | number>({
  opcoes,
  valor,
  onMudar,
  cat,
  rotulo,
}: {
  opcoes: [T, string][]
  valor: T
  onMudar: (v: T) => void
  cat?: boolean
  rotulo: string
}) {
  return (
    <div className={`op-seg${cat ? ' cat' : ''}`} role="radiogroup" aria-label={rotulo}>
      {opcoes.map(([v, nome]) => (
        <button type="button" key={String(v)} role="radio" aria-checked={v === valor} className={v === valor ? 'on' : undefined} onClick={() => onMudar(v)}>
          {nome}
        </button>
      ))}
    </div>
  )
}

/** Folha lateral "Editar item" / "Novo item" — todos os campos editáveis (homebrew, R-02). */
export function FolhaItem({ item, aberta, pedirRemocao, onSalvar, onRemover, onFechar }: Props) {
  const [r, setR] = useState<Rascunho>(() => rascunhoDe(item))
  const [confirmando, setConfirmando] = useState(!!pedirRemocao)
  const [foto, setFoto] = useState<{ arquivo: File; url: string } | null | 'remover'>(null)
  const nome = useRef<HTMLInputElement>(null)
  const arquivo = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!aberta || pedirRemocao) return
    const t = setTimeout(() => nome.current?.focus({ preventScroll: true }), 80)
    return () => clearTimeout(t)
  }, [aberta, pedirRemocao])

  useEffect(() => () => {
    if (foto && foto !== 'remover') URL.revokeObjectURL(foto.url)
  }, [foto])

  const set = <K extends keyof Rascunho>(k: K, v: Rascunho[K]) => setR((x) => ({ ...x, [k]: v }))
  const arma = r.grupo === 'arma'
  const catAuto = categoriaDe({ categoria: r.categoria, melhorias: r.melhorias.filter((m) => m.nome.trim()) })
  const imagemAtual = foto === 'remover' ? null : foto ? foto.url : undefined
  const temFoto = foto === 'remover' ? false : !!foto || !!item?.imagemId

  function salvar() {
    onSalvar(itemDe(r, item), foto === 'remover' ? 'remover' : (foto?.arquivo ?? null))
  }

  return (
    <aside className={`op-folha-lateral${aberta ? ' on' : ''}`} role="dialog" aria-modal="true" aria-label={item ? 'Editar item' : 'Novo item'}>
      <div className="op-modal-cab">
        <h2>{item ? 'Editar item' : 'Novo item'}</h2>
        <span style={{ flex: 1 }} />
        <button className="op-fechar" aria-label="Fechar" onClick={onFechar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <form onSubmit={(e) => (e.preventDefault(), salvar())}>
        <div className="img-troca">
          <ImagemItem
            item={{ grupo: r.grupo, arma: arma ? { tipo: r.tipo } as ItemInventario['arma'] : undefined, imagemId: item?.imagemId, elemento: (r.elemento || undefined) as Elemento | undefined }}
            previa={imagemAtual}
          />
          <div>
            <button type="button" className="op-btn2" onClick={() => arquivo.current?.click()}>
              Trocar imagem
            </button>
            {temFoto && (
              <button type="button" className="op-link" onClick={() => setFoto('remover')}>
                Usar ícone
              </button>
            )}
            <input
              ref={arquivo}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) setFoto({ arquivo: f, url: URL.createObjectURL(f) })
                e.target.value = ''
              }}
            />
            <p className="nota">Sem foto, usa o ícone do tipo.</p>
          </div>
        </div>

        <label className="op-campo2 inteiro">
          <span>Nome</span>
          <input ref={nome} value={r.nome} onChange={(e) => set('nome', e.target.value)} required />
        </label>
        <label className="op-campo2 inteiro">
          <span>Tipo de item</span>
          <select value={r.grupo} onChange={(e) => set('grupo', e.target.value as GrupoItem)}>
            {GRUPOS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.singular}
              </option>
            ))}
          </select>
        </label>
        <div className="op-campo2">
          <span>Categoria base</span>
          <Segmentado rotulo="Categoria base" cat opcoes={ROMANO.map((n, i) => [i, n] as [number, string])} valor={r.categoria} onMudar={(v) => set('categoria', v)} />
        </div>
        <label className="op-campo2">
          <span>Espaços</span>
          <input type="number" inputMode="numeric" min={0} step={1} value={r.espacos} onChange={(e) => set('espacos', e.target.value)} />
        </label>
        <label className="op-campo2 inteiro">
          <span>Categoria final</span>
          <select value={r.categoriaManual} onChange={(e) => set('categoriaManual', e.target.value)}>
            <option value="">Automática: {ROMANO[catAuto]} (base + melhorias)</option>
            {ROMANO.map((n, i) => (
              <option key={n} value={i}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <label className="op-campo2 inteiro">
          <span>Descrição</span>
          <textarea value={r.descricao} onChange={(e) => set('descricao', e.target.value)} />
        </label>
        <label className="op-campo2">
          <span>Dano</span>
          <input value={r.dano} onChange={(e) => set('dano', e.target.value)} placeholder="2d6" />
        </label>
        <label className="op-campo2">
          <span>Tipo de dano</span>
          <select value={r.tipoDano} onChange={(e) => set('tipoDano', e.target.value)}>
            <option value="">—</option>
            {[...new Set([...TIPOS_DANO, ...(r.tipoDano ? [r.tipoDano] : [])])].map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
        </label>
        {r.grupo === 'amaldicoado' && (
          <label className="op-campo2 inteiro">
            <span>Elemento</span>
            <select value={r.elemento} onChange={(e) => set('elemento', e.target.value)}>
              <option value="">—</option>
              {Object.keys(ELEMENTOS).map((el) => (
                <option key={el}>{el}</option>
              ))}
            </select>
          </label>
        )}

        {arma && (
          <>
            <div className="bloco">Arma</div>
            <div className="op-campo2 inteiro">
              <span>Tipo</span>
              <Segmentado rotulo="Tipo" opcoes={Object.entries(TIPOS_ARMA) as [TipoArma, string][]} valor={r.tipo} onMudar={(v) => set('tipo', v)} />
            </div>
            <div className="op-campo2 inteiro">
              <span>Proficiência</span>
              <Segmentado rotulo="Proficiência" opcoes={Object.entries(PROFICIENCIAS) as [Proficiencia, string][]} valor={r.proficiencia} onMudar={(v) => set('proficiencia', v)} />
            </div>
            <div className="op-campo2 inteiro">
              <span>Empunhadura</span>
              <Segmentado rotulo="Empunhadura" opcoes={Object.entries(EMPUNHADURAS) as [Empunhadura, string][]} valor={r.empunhadura} onMudar={(v) => set('empunhadura', v)} />
            </div>
            <label className="op-campo2">
              <span>Dano secundário</span>
              <input value={r.danoSecundario} onChange={(e) => set('danoSecundario', e.target.value)} placeholder="1d8" />
            </label>
            <label className="op-campo2">
              <span>Alcance</span>
              <select value={r.alcance} onChange={(e) => set('alcance', e.target.value)}>
                <option value="">—</option>
                {Object.entries(ALCANCES).map(([k, nome]) => (
                  <option key={k} value={k}>
                    {nome}
                  </option>
                ))}
              </select>
            </label>
            <label className="op-campo2">
              <span>Margem de crítico</span>
              <input type="number" inputMode="numeric" min={2} max={20} value={r.criticoMargem} onChange={(e) => set('criticoMargem', e.target.value)} />
            </label>
            <label className="op-campo2">
              <span>Multiplicador</span>
              <input type="number" inputMode="numeric" min={2} max={10} value={r.criticoMult} onChange={(e) => set('criticoMult', e.target.value)} />
            </label>
            <label className="op-campo2 inteiro">
              <span>Munição</span>
              <input value={r.municao} onChange={(e) => set('municao', e.target.value)} placeholder="Balas curtas" />
            </label>
            <div className="op-campo2 inteiro">
              <span>Habilidades da arma</span>
              <div className="op-chips">
                {Object.entries(HABILIDADES_ARMA).map(([k, nome]) => (
                  <button
                    type="button"
                    key={k}
                    className={`op-chip${r.habilidades.includes(k) ? ' on' : ''}`}
                    aria-pressed={r.habilidades.includes(k)}
                    onClick={() => set('habilidades', r.habilidades.includes(k) ? r.habilidades.filter((h) => h !== k) : [...r.habilidades, k])}
                  >
                    {nome}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        <div className="bloco">Melhorias</div>
        <div className="op-campo2 inteiro melhorias">
          {r.melhorias.map((m, i) => (
            <div key={i} className="linha-melhoria">
              <input
                value={m.nome}
                placeholder="Nome"
                aria-label="Nome da melhoria"
                list="op-modificacoes"
                onChange={(e) => {
                  const nomeNovo = e.target.value
                  const mod = MODIFICACOES.find((x) => normalizar(x.nome) === normalizar(nomeNovo))
                  const lista = [...r.melhorias]
                  lista[i] = { ...m, nome: nomeNovo, efeito: mod && !m.efeito ? mod.efeito : m.efeito }
                  set('melhorias', lista)
                }}
              />
              <input
                value={m.efeito}
                placeholder="Efeito"
                aria-label="Efeito da melhoria"
                onChange={(e) => {
                  const lista = [...r.melhorias]
                  lista[i] = { ...m, efeito: e.target.value }
                  set('melhorias', lista)
                }}
              />
              <button type="button" className="tirar" aria-label={`Tirar ${m.nome || 'melhoria'}`} onClick={() => set('melhorias', r.melhorias.filter((_, j) => j !== i))}>
                ×
              </button>
            </div>
          ))}
          <datalist id="op-modificacoes">
            {MODIFICACOES.filter((m) => m.aplica.includes(r.grupo) || (arma && m.aplica.includes(r.tipo))).map((m) => (
              <option key={m.id} value={m.nome} />
            ))}
          </datalist>
          <button type="button" className="op-link" style={{ alignSelf: 'flex-start' }} onClick={() => set('melhorias', [...r.melhorias, { nome: '', efeito: '' }])}>
            + Adicionar melhoria
          </button>
          <p className="nota">Cada melhoria sobe +I de categoria; iguais não acumulam. As modificações do livro já entram com o efeito nos números.</p>
        </div>
      </form>

      {confirmando &&
        item &&
        createPortal(
          <div
            className="op-confirma-veu"
            onPointerDown={(e) => e.target === e.currentTarget && setConfirmando(false)}
            onKeyDown={(e) => {
              // Esc fecha só o popup, não a bandeja de edição por trás.
              if (e.key !== 'Escape') return
              e.stopPropagation()
              setConfirmando(false)
            }}
          >
            <div className="op-confirma-pop" role="alertdialog" aria-modal="true" aria-labelledby="op-confirma-titulo">
              <h2 id="op-confirma-titulo">Remover item</h2>
              <p>
                Remover <b>{item.nome}</b> do inventário? Esta ação não pode ser desfeita.
              </p>
              <div className="botoes">
                <button className="op-btn2" onClick={() => setConfirmando(false)} autoFocus>
                  Cancelar
                </button>
                <button className="op-btn2 perigo cheio" onClick={() => onRemover(item)}>
                  Remover
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      <div className="acoes">
        {item && (
          <button className="op-btn2 perigo" onClick={() => setConfirmando(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" />
            </svg>
            Remover
          </button>
        )}
        <button className="op-btn2 cheio" onClick={salvar}>
          Salvar
        </button>
      </div>
    </aside>
  )
}
