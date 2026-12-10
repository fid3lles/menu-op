import type { Circulo, ElementoRitual, RitualFicha } from '@/types/rituais'
import { normalizar } from './itens'

/** Nome de cada elemento, na ordem do livro. */
export const ELEMENTOS_RITUAL: Record<ElementoRitual, string> = {
  conhecimento: 'Conhecimento',
  energia: 'Energia',
  morte: 'Morte',
  sangue: 'Sangue',
  medo: 'Medo',
}
export const LISTA_ELEMENTOS = Object.keys(ELEMENTOS_RITUAL) as ElementoRitual[]
/** Elementos que um ritual "à escolha" (Amaldiçoar Arma) pode ter. */
export const ELEMENTOS_ESCOLHA: ElementoRitual[] = ['conhecimento', 'energia', 'morte', 'sangue']

/** Variável CSS da cor de texto de cada elemento (para chips). */
export const COR_TEXTO_ELEMENTO: Record<ElementoRitual, string> = {
  conhecimento: '--conhecimento',
  energia: '--energia-texto',
  morte: '--morte',
  sangue: '--sangue-texto',
  medo: '--medo',
}

export const CIRCULOS: Circulo[] = [1, 2, 3, 4]

/** RI-01: custo em PE por círculo (Tabela 5.2). */
export const CUSTO_CIRCULO: Record<Circulo, number> = { 1: 1, 2: 3, 3: 6, 4: 10 }

/** Limite de PE por turno: NEX ÷ 5 (5% → 1, 35% → 7, 99% → 20). */
export const limitePE = (nex: number) => Math.max(1, Math.ceil(nex / 5))

/** RI-02: DT de resistência = 10 + limite de PE + Presença. */
export const dtRitual = (nex: number, presenca: number) => 10 + limitePE(nex) + presenca

/* ---------- Imagens (máscaras brancas, pintadas pelo CSS) ---------- */

const ARQUIVOS = import.meta.glob<string>(['../assets/rituais/sigilo-*.png', '../assets/rituais/elemento-*.{png,svg}'], {
  eager: true,
  query: '?url',
  import: 'default',
})
const IMAGENS: Record<string, string> = Object.fromEntries(
  Object.entries(ARQUIVOS).map(([caminho, url]) => [caminho.replace(/^.*\/|\.(png|svg)$/g, ''), url]),
)

const slug = (s: string) => normalizar(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

/** Ordem das variantes do sigilo de Amaldiçoar Arma (por elemento). */
const VARIANTE_ARMA: Partial<Record<ElementoRitual, number>> = { conhecimento: 1, energia: 2, morte: 3, sangue: 4 }

/** Símbolo do elemento (marca-d'água dos Detalhes e sigilo provisório). */
export const simboloDe = (el: ElementoRitual) => IMAGENS[`elemento-${el}`]

/**
 * Sigilo do ritual. Por enquanto só há os da p. 124; os outros usam o símbolo do elemento
 * esmaecido (`provisorio`).
 */
export function sigiloDe(r: Pick<RitualFicha, 'nome' | 'elemento' | 'elementoEscolhido' | 'catalogoId'>) {
  const chave = r.elementoEscolhido
    ? `sigilo-amaldicoar-arma-${VARIANTE_ARMA[r.elemento] ?? 1}`
    : `sigilo-${r.catalogoId ?? slug(r.nome)}`
  const url = IMAGENS[chave]
  return url ? { url, provisorio: false } : { url: simboloDe(r.elemento), provisorio: true }
}
