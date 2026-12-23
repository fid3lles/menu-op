import type { Grau, PericiaId } from '@/data/pericias'
import type { HabilidadeFicha } from './habilidades'
import type { ItemInventario } from './itens'
import type { RitualFicha } from './rituais'

/**
 * Modelo da ficha. Começa enxuto e cresce junto com o onboarding.
 * `schemaVersion` permite migrar fichas salvas/importadas no futuro.
 * Campos novos entram como opcionais (com padrão na leitura) para não quebrar fichas antigas.
 */
export const CHARACTER_SCHEMA_VERSION = 1

export type AttributeKey = 'agi' | 'for' | 'int' | 'pre' | 'vig'

export type Attributes = Record<AttributeKey, number>

export type RecursoKey = 'pv' | 'san' | 'pe'

export interface Recurso {
  atual: number
  max: number
}

export interface PericiaFicha {
  grau: Grau
  /** Bônus fixos somados ao teste (itens, poderes, homebrew). */
  bonus?: number
}

/** Parcelas editáveis da Defesa. Bloqueio/Esquiva vazios = calculados a partir das perícias. */
export interface DefesaFicha {
  equip?: number
  outros?: number
  bloqueio?: number
  esquiva?: number
}

export interface DescricaoFicha {
  idade?: number
  aparencia?: string
  /** Até três traços (um em conflito com os outros). */
  personalidade?: string[]
  /** Um evento bom e um ruim. */
  historico?: string
  objetivo?: string
}

export interface Character {
  schemaVersion: number
  id: string
  nome: string
  jogador?: string
  classe?: string
  origem?: string
  /** Nível de Exposição Paranormal, em % (5, 10, 15… 95, 99). */
  nex?: number
  /** Deslocamento em metros. */
  deslocamento?: number
  atributos: Attributes
  pericias?: Partial<Record<PericiaId, PericiaFicha>>
  recursos?: Partial<Record<RecursoKey, Recurso>>
  defesa?: DefesaFicha
  /** Itens carregados, na ordem do jogador (D-09). */
  inventario?: ItemInventario[]
  /** Itens criados pelo jogador ("Criar item personalizado"): moldes para adicionar de novo pelo catálogo. */
  itensPersonalizados?: ItemInventario[]
  /** Rituais conhecidos, na ordem do jogador (TELA-RITUAIS). */
  rituais?: RitualFicha[]
  /** Trilha da classe (nome do livro), escolhida no NEX 10% (TELA-HABILIDADES, HB-01). */
  trilha?: string
  /** Habilidades escolhidas: poderes de classe, paranormais e personalizadas (as automáticas não ficam aqui). */
  habilidades?: HabilidadeFicha[]
  /** Edições do jogador nas habilidades automáticas (homebrew), pelo id da automática. */
  habilidadesEditadas?: Record<string, Partial<HabilidadeFicha>>
  /** Conceito em uma frase (onboarding, passo 1). */
  conceito?: string
  /** Descrição opcional do onboarding (ON-08): não afeta as regras. */
  descricao?: DescricaoFicha
  /** Campos livres para homebrew e dados ainda não modelados. */
  notas?: string
  criadoEm: string
  atualizadoEm: string
}

export const DESLOCAMENTO_PADRAO = 9
export const NEX_PADRAO = 5

export function recursoDe(character: Character, key: RecursoKey): Recurso {
  return character.recursos?.[key] ?? { atual: 0, max: 0 }
}

export function periciaDe(character: Character, id: PericiaId): Required<PericiaFicha> {
  const p = character.pericias?.[id]
  return { grau: p?.grau ?? 0, bonus: p?.bonus ?? 0 }
}
