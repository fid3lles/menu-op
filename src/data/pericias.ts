import type { AttributeKey } from '@/types/character'

/** Perícias da ficha (livro v1.3, p. 329), em ordem alfabética como na ficha. */
export interface PericiaDef {
  id: PericiaId
  nome: string
  atributo: AttributeKey
  /** ✚ — sofre penalidade de carga. */
  carga: boolean
  /** * — só pode ser usada se treinada. */
  somenteTreinada: boolean
}

export type PericiaId =
  | 'acrobacia' | 'adestramento' | 'artes' | 'atletismo' | 'atualidades' | 'ciencias' | 'crime'
  | 'diplomacia' | 'enganacao' | 'fortitude' | 'furtividade' | 'iniciativa' | 'intimidacao'
  | 'intuicao' | 'investigacao' | 'luta' | 'medicina' | 'ocultismo' | 'percepcao' | 'pilotagem'
  | 'pontaria' | 'profissao' | 'reflexos' | 'religiao' | 'sobrevivencia' | 'tatica' | 'tecnologia'
  | 'vontade'

const p = (
  id: PericiaId,
  nome: string,
  atributo: AttributeKey,
  somenteTreinada = false,
  carga = false,
): PericiaDef => ({ id, nome, atributo, somenteTreinada, carga })

export const PERICIAS: PericiaDef[] = [
  p('acrobacia', 'Acrobacia', 'agi', false, true),
  p('adestramento', 'Adestramento', 'pre', true),
  p('artes', 'Artes', 'pre', true),
  p('atletismo', 'Atletismo', 'for'),
  p('atualidades', 'Atualidades', 'int'),
  p('ciencias', 'Ciências', 'int', true),
  p('crime', 'Crime', 'agi', true, true),
  p('diplomacia', 'Diplomacia', 'pre'),
  p('enganacao', 'Enganação', 'pre'),
  p('fortitude', 'Fortitude', 'vig'),
  p('furtividade', 'Furtividade', 'agi', false, true),
  p('iniciativa', 'Iniciativa', 'agi'),
  p('intimidacao', 'Intimidação', 'pre'),
  p('intuicao', 'Intuição', 'pre'),
  p('investigacao', 'Investigação', 'int'),
  p('luta', 'Luta', 'for'),
  p('medicina', 'Medicina', 'int'),
  p('ocultismo', 'Ocultismo', 'int', true),
  p('percepcao', 'Percepção', 'pre'),
  p('pilotagem', 'Pilotagem', 'agi', true),
  p('pontaria', 'Pontaria', 'agi'),
  p('profissao', 'Profissão', 'int', true),
  p('reflexos', 'Reflexos', 'agi'),
  p('religiao', 'Religião', 'pre', true),
  p('sobrevivencia', 'Sobrevivência', 'int'),
  p('tatica', 'Tática', 'int', true),
  p('tecnologia', 'Tecnologia', 'int', true),
  p('vontade', 'Vontade', 'pre'),
]

/** Graus de treinamento: bônus somado ao teste. */
export const GRAUS = [
  { valor: 0, nome: 'Destreinado' },
  { valor: 5, nome: 'Treinado' },
  { valor: 10, nome: 'Veterano' },
  { valor: 15, nome: 'Expert' },
] as const

export type Grau = (typeof GRAUS)[number]['valor']

export function nomeDoGrau(grau: number) {
  return GRAUS.find((g) => g.valor === grau)?.nome ?? `+${grau}`
}

export const ATRIBUTOS: Record<AttributeKey, { sigla: string; nome: string }> = {
  agi: { sigla: 'AGI', nome: 'Agilidade' },
  for: { sigla: 'FOR', nome: 'Força' },
  int: { sigla: 'INT', nome: 'Intelecto' },
  pre: { sigla: 'PRE', nome: 'Presença' },
  vig: { sigla: 'VIG', nome: 'Vigor' },
}
