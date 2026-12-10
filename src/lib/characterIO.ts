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
import type { DadosArma, ItemInventario } from '@/types/itens'
import type { EscalaHabilidade, FonteHabilidade, HabilidadeFicha } from '@/types/habilidades'
import type { Circulo, ElementoRitual, FormaRitual, RitualFicha } from '@/types/rituais'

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

const GRUPOS_ITEM = ['arma', 'protecao', 'municao', 'acessorio', 'explosivo', 'operacional', 'paranormal', 'amaldicoado']
const texto = (v: unknown) => (typeof v === 'string' && v.trim() ? v : undefined)

/** Mantém só itens com nome; normaliza números e listas. Fotos não vêm no JSON (IN-07). */
function lerInventario(data: unknown): ItemInventario[] | undefined {
  if (!Array.isArray(data)) return undefined
  const out: ItemInventario[] = []
  for (const d of data) {
    if (!isRecord(d) || !texto(d.nome)) continue
    const arma = isRecord(d.arma) ? d.arma : undefined
    out.push({
      id: texto(d.id) ?? crypto.randomUUID(),
      catalogoId: texto(d.catalogoId),
      grupo: (GRUPOS_ITEM.includes(d.grupo as string) ? d.grupo : 'operacional') as ItemInventario['grupo'],
      nome: d.nome as string,
      descricao: texto(d.descricao),
      categoria: isNumber(d.categoria) ? Math.min(4, Math.max(0, Math.trunc(d.categoria))) : 0,
      categoriaManual: isNumber(d.categoriaManual) ? Math.min(4, Math.max(0, Math.trunc(d.categoriaManual))) : undefined,
      espacos: isNumber(d.espacos) ? Math.max(0, d.espacos) : 1,
      melhorias: Array.isArray(d.melhorias)
        ? d.melhorias.filter((m): m is Record<string, unknown> => isRecord(m) && !!texto(m.nome)).map((m) => ({
            id: texto(m.id),
            nome: m.nome as string,
            efeito: texto(m.efeito) ?? '',
          }))
        : [],
      dano: texto(d.dano),
      tipoDano: texto(d.tipoDano),
      elemento: texto(d.elemento) as ItemInventario['elemento'],
      arma: arma
        ? {
            tipo: (texto(arma.tipo) ?? 'corpo_a_corpo') as DadosArma['tipo'],
            proficiencia: (texto(arma.proficiencia) ?? 'simples') as DadosArma['proficiencia'],
            empunhadura: (texto(arma.empunhadura) ?? 'uma_mao') as DadosArma['empunhadura'],
            danoSecundario: texto(arma.danoSecundario),
            criticoMargem: isNumber(arma.criticoMargem) ? arma.criticoMargem : 20,
            criticoMult: isNumber(arma.criticoMult) ? arma.criticoMult : 2,
            alcance: texto(arma.alcance) as DadosArma['alcance'],
            municao: texto(arma.municao),
            habilidades: Array.isArray(arma.habilidades) ? arma.habilidades.filter((h): h is string => typeof h === 'string') : undefined,
          }
        : undefined,
    })
  }
  return out
}

/** Mantém só perícias conhecidas, com grau válido (0/5/10/15). */
const ELEMENTOS_RITUAL: ElementoRitual[] = ['conhecimento', 'energia', 'morte', 'sangue', 'medo']

function lerForma(data: unknown): FormaRitual | undefined {
  if (!isRecord(data)) return undefined
  return {
    peExtra: isNumber(data.peExtra) ? Math.max(0, Math.trunc(data.peExtra)) : 0,
    requisito: texto(data.requisito),
    efeito: typeof data.efeito === 'string' ? data.efeito : '',
  }
}

/** Mantém só rituais com nome; elemento e círculo inválidos voltam ao padrão. */
function lerRituais(data: unknown): RitualFicha[] | undefined {
  if (!Array.isArray(data)) return undefined
  const out: RitualFicha[] = []
  for (const d of data) {
    if (!isRecord(d) || !texto(d.nome)) continue
    const circulo = isNumber(d.circulo) ? Math.min(4, Math.max(1, Math.trunc(d.circulo))) : 1
    const str = (v: unknown) => (typeof v === 'string' ? v : '')
    out.push({
      id: texto(d.id) ?? crypto.randomUUID(),
      catalogoId: texto(d.catalogoId),
      nome: d.nome as string,
      elemento: ELEMENTOS_RITUAL.includes(d.elemento as ElementoRitual) ? (d.elemento as ElementoRitual) : 'conhecimento',
      elementoEscolhido: d.elementoEscolhido === true || undefined,
      circulo: circulo as Circulo,
      execucao: str(d.execucao),
      alcance: str(d.alcance),
      alvoArea: str(d.alvoArea),
      duracao: str(d.duracao),
      resistencia: texto(d.resistencia),
      efeito: str(d.efeito),
      discente: lerForma(d.discente),
      verdadeiro: lerForma(d.verdadeiro),
      requerTrilha: texto(d.requerTrilha),
      pagina: isNumber(d.pagina) ? Math.trunc(d.pagina) : undefined,
    })
  }
  return out
}

const FONTES_HABILIDADE: FonteHabilidade[] = ['origem', 'classe', 'trilha', 'paranormal', 'outra']

function lerEscala(data: unknown): EscalaHabilidade[] | undefined {
  if (!Array.isArray(data)) return undefined
  const out = data
    .filter((e) => isRecord(e) && isNumber(e.nex) && typeof e.texto === 'string')
    .map((e) => ({ nex: e.nex as number, texto: e.texto as string, ...(isNumber(e.pe) ? { pe: e.pe } : {}) }))
  return out.length ? out : undefined
}

/** Campos de uma habilidade; `parcial` aceita a falta de nome/fonte (edições das automáticas). */
function lerCamposHabilidade(d: Record<string, unknown>): Partial<HabilidadeFicha> {
  const num = (v: unknown) => (isNumber(v) ? Math.max(0, Math.trunc(v)) : undefined)
  const out: Partial<HabilidadeFicha> = {
    nome: texto(d.nome),
    fonte: FONTES_HABILIDADE.includes(d.fonte as FonteHabilidade) ? (d.fonte as FonteHabilidade) : undefined,
    subtitulo: texto(d.subtitulo),
    elemento: ELEMENTOS_RITUAL.includes(d.elemento as ElementoRitual) ? (d.elemento as ElementoRitual) : undefined,
    nexGanho: num(d.nexGanho),
    custoPe: num(d.custoPe),
    preRequisitos: texto(d.preRequisitos),
    efeito: typeof d.efeito === 'string' ? d.efeito : undefined,
    afinidade: texto(d.afinidade),
    escala: lerEscala(d.escala),
    pagina: num(d.pagina) || undefined,
  }
  for (const k of Object.keys(out) as (keyof HabilidadeFicha)[]) if (out[k] === undefined) delete out[k]
  return out
}

/** Habilidades escolhidas: precisam de nome; fonte inválida vira "outra". */
function lerHabilidades(data: unknown): HabilidadeFicha[] | undefined {
  if (!Array.isArray(data)) return undefined
  const out: HabilidadeFicha[] = []
  for (const d of data) {
    if (!isRecord(d) || !texto(d.nome)) continue
    const campos = lerCamposHabilidade(d)
    out.push({
      ...campos,
      id: texto(d.id) ?? crypto.randomUUID(),
      catalogoId: texto(d.catalogoId),
      nome: campos.nome!,
      fonte: campos.fonte ?? 'outra',
      efeito: campos.efeito ?? '',
    })
  }
  return out
}

function lerHabilidadesEditadas(data: unknown): Character['habilidadesEditadas'] {
  if (!isRecord(data)) return undefined
  const out: NonNullable<Character['habilidadesEditadas']> = {}
  for (const [id, d] of Object.entries(data)) if (isRecord(d)) out[id] = lerCamposHabilidade(d)
  return out
}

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
    inventario: lerInventario(data.inventario),
    itensPersonalizados: lerInventario(data.itensPersonalizados),
    rituais: lerRituais(data.rituais),
    trilha: texto(data.trilha),
    habilidades: lerHabilidades(data.habilidades),
    habilidadesEditadas: lerHabilidadesEditadas(data.habilidadesEditadas),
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
