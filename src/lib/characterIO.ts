import { CHARACTER_SCHEMA_VERSION, type AttributeKey, type Character } from '@/types/character'

const ATTRIBUTE_KEYS: AttributeKey[] = ['agi', 'for', 'int', 'pre', 'vig']

export class CharacterImportError extends Error {}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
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
