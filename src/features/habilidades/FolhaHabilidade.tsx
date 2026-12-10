import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { PopupConfirma } from '@/components/PopupConfirma'
import { COR_TEXTO_ELEMENTO, ELEMENTOS_ESCOLHA, ELEMENTOS_RITUAL } from '@/data/rituais'
import type { FonteHabilidade, HabilidadeFicha } from '@/types/habilidades'
import type { ElementoRitual } from '@/types/rituais'
import { FONTES, NOME_FONTE } from './regras'

interface Props {
  /** Habilidade sendo editada; `null` = nova habilidade personalizada. */
  habilidade: HabilidadeFicha | null
  /** A automática já tem edições do jogador (mostra "Restaurar"). */
  editada?: boolean
  nexAtual: number
  onSalvar: (habilidade: HabilidadeFicha) => void
  onRemover: (habilidade: HabilidadeFicha) => void
  /** Desfaz as edições de uma automática (volta ao texto do livro). */
  onRestaurar: (habilidade: HabilidadeFicha) => void
  onFechar: () => void
}

interface Rascunho {
  nome: string
  fonte: FonteHabilidade
  elemento: ElementoRitual
  nex: string
  custo: string
  pre: string
  efeito: string
  pagina: string
}

const rascunhoDe = (h: HabilidadeFicha | null, nex: number): Rascunho => ({
  nome: h?.nome ?? '',
  fonte: h?.fonte ?? 'outra',
  elemento: h?.elemento ?? 'conhecimento',
  nex: h ? (h.nexGanho != null ? String(h.nexGanho) : '') : String(nex),
  custo: h?.custoPe != null ? String(h.custoPe) : '',
  pre: h?.preRequisitos ?? '',
  efeito: h?.efeito ?? '',
  pagina: h?.pagina ? String(h.pagina) : '',
})

const inteiro = (v: string) => {
  const n = Number.parseInt(v, 10)
  return Number.isFinite(n) && n >= 0 ? n : undefined
}

function habilidadeDe(x: Rascunho, base: HabilidadeFicha | null): HabilidadeFicha {
  return {
    ...base,
    id: base?.id ?? crypto.randomUUID(),
    nome: x.nome.trim() || 'Habilidade sem nome',
    fonte: x.fonte,
    elemento: x.fonte === 'paranormal' ? x.elemento : undefined,
    nexGanho: inteiro(x.nex),
    custoPe: inteiro(x.custo),
    preRequisitos: x.pre.trim() || undefined,
    efeito: x.efeito.trim(),
    pagina: inteiro(x.pagina) || undefined,
  }
}

/** Folha lateral "Editar habilidade" / "Nova habilidade" (homebrew, HB-05). */
export function FolhaHabilidade({ habilidade, editada, nexAtual, onSalvar, onRemover, onRestaurar, onFechar }: Props) {
  const [x, setX] = useState<Rascunho>(() => rascunhoDe(habilidade, nexAtual))
  const [confirmando, setConfirmando] = useState<'remover' | 'restaurar' | null>(null)
  const nome = useRef<HTMLInputElement>(null)
  const auto = !!habilidade?.auto

  useEffect(() => {
    const t = setTimeout(() => nome.current?.focus({ preventScroll: true }), 80)
    return () => clearTimeout(t)
  }, [])

  const set = <K extends keyof Rascunho>(k: K, v: Rascunho[K]) => setX((r) => ({ ...r, [k]: v }))
  const salvar = () => onSalvar(habilidadeDe(x, habilidade))

  const campo = (k: 'nex' | 'custo' | 'pagina', rotulo: string, ph?: string) => (
    <label className="op-campo2">
      <span>{rotulo}</span>
      <input type="number" inputMode="numeric" min={0} placeholder={ph} value={x[k]} onChange={(e) => set(k, e.target.value)} />
    </label>
  )

  const titulo = habilidade ? 'Editar habilidade' : 'Nova habilidade'
  return (
    <aside className="op-folha-lateral on op-folha-hab" role="dialog" aria-modal="true" aria-label={titulo}>
      <div className="op-modal-cab">
        <h2>{titulo}</h2>
        <span style={{ flex: 1 }} />
        <button className="op-fechar" aria-label="Fechar" onClick={onFechar}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </div>

      <form onSubmit={(e) => (e.preventDefault(), salvar())}>
        {auto && (
          <div className="op-campo2 inteiro">
            <span className="op-auto">Habilidade automática: as mudanças valem só para esta ficha (homebrew).</span>
          </div>
        )}
        <label className="op-campo2 inteiro">
          <span>Nome</span>
          <input ref={nome} value={x.nome} onChange={(e) => set('nome', e.target.value)} required />
        </label>
        <div className="op-campo2 inteiro">
          <span>Fonte</span>
          <div className="op-seg" role="radiogroup" aria-label="Fonte">
            {FONTES.map((f) => (
              <button
                type="button"
                key={f}
                role="radio"
                aria-checked={x.fonte === f}
                className={x.fonte === f ? 'on' : undefined}
                // A fonte de uma automática vem do livro.
                disabled={auto && x.fonte !== f}
                onClick={() => set('fonte', f)}
              >
                {NOME_FONTE[f]}
              </button>
            ))}
          </div>
        </div>
        {x.fonte === 'paranormal' && (
          <div className="op-campo2 inteiro">
            <span>Elemento</span>
            <div className="op-seg el" role="radiogroup" aria-label="Elemento">
              {ELEMENTOS_ESCOLHA.map((el) => (
                <button
                  type="button"
                  key={el}
                  role="radio"
                  aria-checked={x.elemento === el}
                  className={x.elemento === el ? 'on' : undefined}
                  style={{ '--c': `var(${COR_TEXTO_ELEMENTO[el]})` } as CSSProperties}
                  onClick={() => set('elemento', el)}
                >
                  {ELEMENTOS_RITUAL[el]}
                </button>
              ))}
            </div>
          </div>
        )}
        {campo('nex', 'NEX em que ganhou (%)')}
        {campo('custo', 'Custo (PE)', habilidade?.escala ? 'Pela tabela do NEX' : '—')}
        <label className="op-campo2 inteiro">
          <span>Pré-requisitos</span>
          <input value={x.pre} placeholder="Nenhum" onChange={(e) => set('pre', e.target.value)} />
        </label>
        <label className="op-campo2 inteiro">
          <span>Efeito</span>
          <textarea style={{ minHeight: 96 }} value={x.efeito} onChange={(e) => set('efeito', e.target.value)} />
        </label>
        {campo('pagina', 'Página')}
      </form>

      {confirmando === 'remover' && habilidade && (
        <PopupConfirma titulo="Remover habilidade" onConfirmar={() => onRemover(habilidade)} onCancelar={() => setConfirmando(null)}>
          Remover <b>{habilidade.nome}</b> das suas habilidades? Esta ação não pode ser desfeita.
        </PopupConfirma>
      )}
      {confirmando === 'restaurar' && habilidade && (
        <PopupConfirma
          titulo="Restaurar habilidade"
          confirmar="Restaurar"
          onConfirmar={() => onRestaurar(habilidade)}
          onCancelar={() => setConfirmando(null)}
        >
          Desfazer as suas edições em <b>{habilidade.nome}</b> e voltar ao texto do livro?
        </PopupConfirma>
      )}

      <div className="acoes">
        {habilidade && !auto && (
          <button className="op-btn2 perigo" onClick={() => setConfirmando('remover')}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" />
            </svg>
            Remover
          </button>
        )}
        {auto && editada && (
          <button className="op-btn2" onClick={() => setConfirmando('restaurar')}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 12a8 8 0 1 0 2.3-5.6M4 4v4.5h4.5" />
            </svg>
            Restaurar
          </button>
        )}
        <button className="op-btn2 cheio" onClick={salvar}>
          Salvar
        </button>
      </div>
    </aside>
  )
}
