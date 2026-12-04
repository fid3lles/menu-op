/**
 * Modelo da ficha. Começa enxuto e cresce junto com o onboarding.
 * `schemaVersion` permite migrar fichas salvas/importadas no futuro.
 */
export const CHARACTER_SCHEMA_VERSION = 1

export type AttributeKey = 'agi' | 'for' | 'int' | 'pre' | 'vig'

export type Attributes = Record<AttributeKey, number>

export interface Character {
  schemaVersion: number
  id: string
  nome: string
  jogador?: string
  atributos: Attributes
  /** Campos livres para homebrew e dados ainda não modelados. */
  notas?: string
  criadoEm: string
  atualizadoEm: string
}
