import { PERICIAS, GRAUS } from '@/data/pericias'
import {
  CHARACTER_SCHEMA_VERSION,
  type AttributeKey,
  type Character,
  type DefesaFicha,
  type PericiaFicha,
  type Recurso,
  type RecursoKey,
} from '@/types/character'

const ATTRIBUTE_KEYS: AttributeKey[] = ['agi', 'for', 'int', 'pre', 'vig']
const RECURSO_KEYS: RecursoKey[] = ['pv', 'san', 'pe']

export class CharacterImportError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

/** Mantém só recursos com `atual`/`max` numéricos (o resto é descartado em silêncio). */
function lerRecursos(data: unknown): Character['recursos'] {
  if (!isRecord(data)) return undefined
  const out: Partial<Record<RecursoKey, Recurso>> = {}
  for (const k of RECURSO_KEYS) {
    const r = data[k]
    if (isRecord(r) && isNumber(r.atual) && isNumber(r.max)) {
      const max = Math.max(0, Math.floor(r.max))
      out[k] = { max, atual: Math.min(max, Math.max(0, Math.floor(r.atual))) }
    }
  }
  return out
}

/** Mantém só as parcelas numéricas da Defesa. */
function lerDefesa(data: unknown): DefesaFicha | undefined {
  if (!isRecord(data)) return undefined
  const out: DefesaFicha = {}
  for (const k of ['equip', 'outros', 'bloqueio', 'esquiva'] as const) {
    if (isNumber(data[k])) out[k] = Math.trunc(data[k])
  }
  return out
}

/** Mantém só perícias conhecidas, com grau válido (0/5/10/15). */
function lerPericias(data: unknown): Character['pericias'] {
  if (!isRecord(data)) return undefined
  const graus = GRAUS.map((g) => g.valor as number)
  const out: Character['pericias'] = {}
  for (const def of PERICIAS) {
    const p = data[def.id]
    if (isRecord(p) && isNumber(p.grau) && graus.includes(p.grau)) {
      out[def.id] = { grau: p.grau, ...(isNumber(p.bonus) ? { bonus: p.bonus } : {}) } as PericiaFicha
    }
  }
  return out
}

/** Valida o JSON importado. Será substituída por um schema completo quando a ficha crescer. */
export function parseCharacterJson(text: string): Character {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new CharacterImportError('O arquivo não é um JSON válido.')
  }

  if (!isRecord(data)) throw new CharacterImportError('Formato de ficha inválido.')
  if (typeof data.nome !== 'string' || !data.nome.trim()) {
    throw new CharacterImportError('A ficha precisa ter um nome.')
  }
  if (!isRecord(data.atributos)) throw new CharacterImportError('A ficha precisa ter atributos.')
  for (const key of ATTRIBUTE_KEYS) {
    if (typeof data.atributos[key] !== 'number') {
      throw new CharacterImportError(`Atributo "${key}" ausente ou inválido.`)
    }
  }

  const now = new Date().toISOString()
  return {
    ...(data as unknown as Character),
    schemaVersion: typeof data.schemaVersion === 'number' ? data.schemaVersion : CHARACTER_SCHEMA_VERSION,
    id: typeof data.id === 'string' ? data.id : crypto.randomUUID(),
    classe: typeof data.classe === 'string' ? data.classe : undefined,
    origem: typeof data.origem === 'string' ? data.origem : undefined,
    nex: isNumber(data.nex) ? Math.min(99, Math.max(0, data.nex)) : undefined,
    deslocamento: isNumber(data.deslocamento) ? data.deslocamento : undefined,
    pericias: lerPericias(data.pericias),
    recursos: lerRecursos(data.recursos),
    defesa: lerDefesa(data.defesa),
    criadoEm: typeof data.criadoEm === 'string' ? data.criadoEm : now,
    atualizadoEm: now,
  }
}

export function downloadCharacterJson(character: Character) {
  const blob = new Blob([JSON.stringify(character, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${character.nome.trim().replace(/[^\p{L}\p{N} _-]/gu, '') || 'ficha'}.json`
  a.click()
  URL.revokeObjectURL(url)
}
