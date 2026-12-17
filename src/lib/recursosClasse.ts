import type { Attributes, RecursoKey } from '@/types/character'

/**
 * PV, PE e SAN máximos pela classe (livro v1.3, Cap. 1): valor inicial no NEX 5% e o ganho a
 * cada 5% de NEX a mais (NEX 99% conta como o 20º nível).
 */
const REGRAS: Record<string, Record<RecursoKey, { inicial: (a: Attributes) => number; porNex: (a: Attributes) => number }>> = {
  combatente: {
    pv: { inicial: (a) => 20 + a.vig, porNex: (a) => 4 + a.vig },
    pe: { inicial: (a) => 2 + a.pre, porNex: (a) => 2 + a.pre },
    san: { inicial: () => 12, porNex: () => 3 },
  },
  especialista: {
    pv: { inicial: (a) => 16 + a.vig, porNex: (a) => 3 + a.vig },
    pe: { inicial: (a) => 3 + a.pre, porNex: (a) => 3 + a.pre },
    san: { inicial: () => 16, porNex: () => 4 },
  },
  ocultista: {
    pv: { inicial: (a) => 12 + a.vig, porNex: (a) => 2 + a.vig },
    pe: { inicial: (a) => 4 + a.pre, porNex: (a) => 4 + a.pre },
    san: { inicial: () => 20, porNex: () => 5 },
  },
}

/** Níveis de NEX acima do primeiro (5% → 0, 10% → 1 … 95% → 18, 99% → 19). */
export const niveisAcima = (nex: number) => (nex >= 99 ? 19 : Math.max(0, Math.floor(nex / 5) - 1))

/** Máximo do recurso pela classe, ou `undefined` se a classe não é do livro. */
export function maximoPelaClasse(classeId: string | undefined, key: RecursoKey, atributos: Attributes, nex: number) {
  const r = classeId ? REGRAS[classeId]?.[key] : undefined
  if (!r) return undefined
  return Math.max(1, r.inicial(atributos) + niveisAcima(nex) * r.porNex(atributos))
}
