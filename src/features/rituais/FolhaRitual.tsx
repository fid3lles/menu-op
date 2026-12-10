import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { PopupConfirma } from '@/components/PopupConfirma'
import { Segmentado } from '@/components/Segmentado'
import { CIRCULOS, COR_TEXTO_ELEMENTO, ELEMENTOS_RITUAL, LISTA_ELEMENTOS } from '@/data/rituais'
import type { Circulo, ElementoRitual, FormaRitual, RitualFicha } from '@/types/rituais'
import { SigiloRitual } from './CardRitual'

interface Props {
  /** Ritual sendo editado; `null` = novo ritual personalizado. */
  ritual: RitualFicha | null
  onSalvar: (ritual: RitualFicha) => void
  onRemover: (ritual: RitualFicha) => void
  onFechar: () => void
}

interface RascunhoForma {
  pe: string
  requisito: string
  efeito: string
}

interface Rascunho {
  nome: string
  elemento: ElementoRitual
  circulo: Circulo
  execucao: string
  alcance: string
  alvoArea: string
  duracao: string
  resistencia: string
  efeito: string
  discente: RascunhoForma
  verdadeiro: RascunhoForma
  pagina: string
}

const formaRascunho = (f?: FormaRitual): RascunhoForma => ({
  pe: f ? String(f.peExtra) : '',
  requisito: f?.requisito ?? '',
  efeito: f?.efeito ?? '',
})

const rascunhoDe = (r: RitualFicha | null): Rascunho => ({
  nome: r?.nome ?? '',
  elemento: r?.elemento ?? 'conhecimento',
  circulo: r?.circulo ?? 1,
  execucao: r?.execucao ?? 'Padrão',
  alcance: r?.alcance ?? '',
  alvoArea: r?.alvoArea ?? '',
  duracao: r?.duracao ?? '',
  resistencia: r?.resistencia ?? '',
  efeito: r?.efeito ?? '',
  discente: formaRascunho(r?.discente),
  verdadeiro: formaRascunho(r?.verdadeiro),
  pagina: r?.pagina ? String(r.pagina) : '',
})

/** Forma preenchida só se tiver PE ou efeito. */
function formaDe(f: RascunhoForma): FormaRitual | undefined {
  if (!f.pe.trim() && !f.efeito.trim()) return undefined
  const pe = Number.parseInt(f.pe, 10)
  return { peExtra: Number.isFinite(pe) ? Math.max(0, pe) : 0, requisito: f.requisito.trim() || undefined, efeito: f.efeito.trim() }
}

function ritualDe(x: Rascunho, base: RitualFicha | null): RitualFicha {
  const pagina = Number.parseInt(x.pagina, 10)
  return {
    ...base,
    id: base?.id ?? crypto.randomUUID(),
    nome: x.nome.trim() || 'Ritual sem nome',
    elemento: x.elemento,
    // Trocar o elemento à mão num Amaldiçoar Arma mantém o sigilo da variante certa.
    elementoEscolhido: base?.elementoEscolhido && x.elemento !== 'medo' ? true : undefined,
    circulo: x.circulo,
    execucao: x.execucao.trim(),
    alcance: x.alcance.trim(),
    alvoArea: x.alvoArea.trim(),
    duracao: x.duracao.trim(),
    resistencia: x.resistencia.trim() || undefined,
    efeito: x.efeito.trim(),
    discente: formaDe(x.discente),
    verdadeiro: formaDe(x.verdadeiro),
    pagina: Number.isFinite(pagina) && pagina > 0 ? pagina : undefined,
  }
}

/** Folha lateral "Editar ritual" / "Novo ritual" — todos os campos editáveis (homebrew, R-02). */
export function FolhaRitual({ ritual, onSalvar, onRemover, onFechar }: Props) {
  const [x, setX] = useState<Rascunho>(() => rascunhoDe(ritual))
  const [confirmando, setConfirmando] = useState(false)
  const nome = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const t = setTimeout(() => nome.current?.focus({ preventScroll: true }), 80)
    return () => clearTimeout(t)
  }, [])

  const set = <K extends keyof Rascunho>(k: K, v: Rascunho[K]) => setX((r) => ({ ...r, [k]: v }))
  const setForma = (k: 'discente' | 'verdadeiro', campo: keyof RascunhoForma, v: string) =>
    setX((r) => ({ ...r, [k]: { ...r[k], [campo]: v } }))

  const salvar = () => onSalvar(ritualDe(x, ritual))

  const campo = (k: 'execucao' | 'alcance' | 'alvoArea' | 'duracao' | 'resistencia', rotulo: string, inteiro?: boolean, ph?: string) => (
    <label className={`op-campo2${inteiro ? ' inteiro' : ''}`}>
      <span>{rotulo}</span>
      <input value={x[k]} placeholder={ph} onChange={(e) => set(k, e.target.value)} />
    </label>
  )

  const blocoForma = (k: 'discente' | 'verdadeiro', rotulo: string) => (
    <>
      <div className="bloco">{rotulo}</div>
      <label className="op-campo2">
        <span>PE extra</span>
        <input type="number" inputMode="numeric" min={0} placeholder="—" value={x[k].pe} onChange={(e) => setForma(k, 'pe', e.target.value)} />
      </label>
      <label className="op-campo2">
        <span>Requisito</span>
        <input placeholder="3º círculo e afinidade" value={x[k].requisito} onChange={(e) => setForma(k, 'requisito', e.target.value)} />
      </label>
      <label className="op-campo2 inteiro">
        <span>Efeito</span>
        <textarea value={x[k].efeito} onChange={(e) => setForma(k, 'efeito', e.target.value)} />
      </label>
    </>
  )

  const titulo = ritual ? 'Editar ritual' : 'Novo ritual'
  return (
    <aside className="op-folha-lateral on" role="dialog" aria-modal="true" aria-label={titulo}>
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
        <div className="img-troca">
          <SigiloRitual
            ritual={{ nome: x.nome, elemento: x.elemento, elementoEscolhido: ritual?.elementoEscolhido, catalogoId: ritual?.catalogoId }}
          />
          <p className="nota">O sigilo vem do livro. Rituais personalizados usam o símbolo do elemento.</p>
        </div>

        <label className="op-campo2 inteiro">
          <span>Nome</span>
          <input ref={nome} value={x.nome} onChange={(e) => set('nome', e.target.value)} required />
        </label>
        <div className="op-campo2 inteiro">
          <span>Elemento</span>
          <div className="op-seg el" role="radiogroup" aria-label="Elemento">
            {LISTA_ELEMENTOS.map((el) => (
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
        <div className="op-campo2 inteiro">
          <span>Círculo</span>
          <Segmentado rotulo="Círculo" cat opcoes={CIRCULOS.map((c) => [c, `${c}º`] as [Circulo, string])} valor={x.circulo} onMudar={(v) => set('circulo', v)} />
        </div>
        {campo('execucao', 'Execução')}
        {campo('alcance', 'Alcance')}
        {campo('alvoArea', 'Alvo / Área')}
        {campo('duracao', 'Duração')}
        {campo('resistencia', 'Resistência', true, 'Vontade anula (vazio = nenhuma)')}
        <label className="op-campo2 inteiro">
          <span>Efeito</span>
          <textarea style={{ minHeight: 84 }} value={x.efeito} onChange={(e) => set('efeito', e.target.value)} />
        </label>

        {blocoForma('discente', 'Discente')}
        {blocoForma('verdadeiro', 'Verdadeiro')}

        <div className="bloco">Referência</div>
        <label className="op-campo2">
          <span>Página</span>
          <input type="number" inputMode="numeric" min={1} value={x.pagina} onChange={(e) => set('pagina', e.target.value)} />
        </label>
      </form>

      {confirmando && ritual && (
        <PopupConfirma titulo="Remover ritual" onConfirmar={() => onRemover(ritual)} onCancelar={() => setConfirmando(false)}>
          Remover <b>{ritual.nome}</b> dos seus rituais? Esta ação não pode ser desfeita.
        </PopupConfirma>
      )}

      <div className="acoes">
        {ritual && (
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
