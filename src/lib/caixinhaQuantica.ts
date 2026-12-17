import { CLASSES, ORIGENS } from '@/data/catalogoHabilidades'
import { PERICIAS, type PericiaId } from '@/data/pericias'
import {
  CHARACTER_SCHEMA_VERSION,
  DESLOCAMENTO_PADRAO,
  NEX_PADRAO,
  type AttributeKey,
  type Character,
  type PericiaFicha,
  type Recurso,
  type RecursoKey,
} from '@/types/character'
import { CharacterImportError } from './characterIO'
import { maximoPelaClasse } from './recursosClasse'

/**
 * Importar ficha da Caixinha Quântica (TELA-MENUS 3.1, MN-15): converte o JSON daquele site para
 * o formato do Menu OP. Inventário e rituais não vêm (podem ser homebrew); patente e habilidades
 * em texto vão para as notas.
 */
export interface ResumoCaixinha {
  nome: string
  classe?: string
  nex: number
  origem?: string
  trilha?: string
  periciasTreinadas: number
  periciasNaoReconhecidas: string[]
  /** Classe, origem ou trilha que não existe no livro e ficou guardada como texto. */
  comoTexto: string[]
  recursos: Record<RecursoKey, Recurso>
  /** Patente e/ou habilidades acrescentadas às notas. */
  nasNotas: string[]
  inventarioIgnorado: boolean
  rituaisIgnorados: boolean
}

const ATRIBUTOS: AttributeKey[] = ['agi', 'for', 'int', 'pre', 'vig']
const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
const ehObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : undefined)
const txt = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const temConteudo = (v: unknown) => (Array.isArray(v) ? v.length > 0 : ehObj(v) ? Object.keys(v).length > 0 : !!txt(v))

/** É uma ficha da Caixinha Quântica? (tem `attr` e perícias com nomes como chaves) */
export function pareceCaixinha(dados: unknown) {
  if (!ehObj(dados) || !ehObj(dados.attr) || !ehObj(dados.pericias)) return false
  const nomes = new Set(PERICIAS.map((p) => norm(p.nome)))
  const chaves = Object.keys(dados.pericias)
  return chaves.length === 0 || chaves.some((k) => nomes.has(norm(k)))
}

export function converterCaixinha(texto: string): { character: Character; resumo: ResumoCaixinha } {
  let dados: unknown
  try {
    dados = JSON.parse(texto)
  } catch {
    throw new CharacterImportError('O arquivo não é um JSON válido.')
  }
  if (!pareceCaixinha(dados)) throw new CharacterImportError('Este arquivo não parece ser uma ficha da Caixinha Quântica.')
  const d = dados as Record<string, unknown>
  const attr = d.attr as Record<string, unknown>

  const nome = txt(d.nome)
  if (!nome) throw new CharacterImportError('A ficha precisa ter um nome.')
  const atributos = {} as Character['atributos']
  for (const k of ATRIBUTOS) {
    const v = num(attr[k])
    if (v === undefined) throw new CharacterImportError(`Atributo "${k}" ausente ou inválido.`)
    atributos[k] = Math.trunc(v)
  }

  const comoTexto: string[] = []
  // Classe, origem e trilha: pelo nome do livro; desconhecidas ficam como vieram (homebrew).
  const classeTxt = txt(d.classe)
  const classeDef = classeTxt ? CLASSES.find((c) => norm(c.nome) === norm(classeTxt) || c.id === norm(classeTxt)) : undefined
  if (classeTxt && !classeDef) comoTexto.push(`Classe "${classeTxt}"`)
  const origemTxt = txt(d.origem)
  const origemDef = origemTxt ? ORIGENS.find((o) => norm(o.nome) === norm(origemTxt)) : undefined
  if (origemTxt && !origemDef) comoTexto.push(`Origem "${origemTxt}"`)
  const trilhaTxt = txt(d.trilha)
  const trilhaDef = trilhaTxt ? classeDef?.trilhas.find((t) => norm(t.nome) === norm(trilhaTxt)) : undefined
  if (trilhaTxt && !trilhaDef) comoTexto.push(`Trilha "${trilhaTxt}"`)

  const nexBruto = num(d.nex)
  const nex = nexBruto === undefined ? NEX_PADRAO : Math.min(99, Math.max(0, Math.round(nexBruto)))

  // Perícias: valor = grau (5/10/15); `outros` = bônus fixo extra.
  const porNome = new Map(PERICIAS.map((p) => [norm(p.nome), p.id]))
  const pericias: Partial<Record<PericiaId, PericiaFicha>> = {}
  const naoReconhecidas: string[] = []
  for (const [k, v] of Object.entries(d.pericias as Record<string, unknown>)) {
    const id = porNome.get(norm(k))
    if (!id) {
      naoReconhecidas.push(k)
      continue
    }
    const g = num(v) ?? 0
    const grau = g >= 15 ? 15 : g >= 10 ? 10 : g >= 5 ? 5 : 0
    if (grau) pericias[id] = { grau } as PericiaFicha
  }
  if (ehObj(d.outros))
    for (const [k, v] of Object.entries(d.outros)) {
      const id = porNome.get(norm(k))
      const b = num(v)
      if (!id) {
        if (b && !naoReconhecidas.includes(k)) naoReconhecidas.push(k)
        continue
      }
      if (b) pericias[id] = { grau: pericias[id]?.grau ?? 0, bonus: Math.trunc(b) } as PericiaFicha
    }

  // Recursos: máximo pela classe (a Caixinha não manda); atual null/ausente = cheio.
  const atual = ehObj(d.atual) ? d.atual : {}
  const recursos = {} as Record<RecursoKey, Recurso>
  for (const k of ['pv', 'san', 'pe'] as RecursoKey[]) {
    const max = maximoPelaClasse(classeDef?.id, k, atributos, nex) ?? Math.max(1, num(atual[k]) ?? 1)
    const a = num(atual[k])
    recursos[k] = { max, atual: a === undefined ? max : Math.min(max, Math.max(0, Math.trunc(a))) }
  }

  const deslocamento = Number.parseInt(String(d.deslocamento ?? '').replace(/[^\d]/g, ''), 10)
  const protecao = num(d.protecao)

  // Notas: as da ficha, a patente e as habilidades em texto (para não perder nada).
  const nasNotas: string[] = []
  const blocos: string[] = []
  if (txt(d.notas)) blocos.push(txt(d.notas)!)
  if (txt(d.patente)) {
    blocos.push(`Patente: ${txt(d.patente)}`)
    nasNotas.push('Patente')
  }
  if (txt(d.habilidades)) {
    blocos.push(`Habilidades (importadas da Caixinha Quântica):\n${txt(d.habilidades)}`)
    nasNotas.push('Habilidades')
  }

  const agora = new Date().toISOString()
  const character: Character = {
    schemaVersion: CHARACTER_SCHEMA_VERSION,
    id: crypto.randomUUID(),
    nome,
    jogador: txt(d.jogador),
    classe: classeDef?.nome ?? classeTxt,
    origem: origemDef?.nome ?? origemTxt,
    trilha: trilhaDef?.nome ?? trilhaTxt,
    nex,
    deslocamento: Number.isFinite(deslocamento) && deslocamento > 0 ? deslocamento : DESLOCAMENTO_PADRAO,
    atributos,
    pericias,
    recursos,
    defesa: protecao ? { equip: Math.trunc(protecao) } : undefined,
    notas: blocos.length ? blocos.join('\n\n') : undefined,
    criadoEm: agora,
    atualizadoEm: agora,
  }
  return {
    character,
    resumo: {
      nome,
      classe: character.classe,
      nex,
      origem: character.origem,
      trilha: character.trilha,
      periciasTreinadas: Object.values(pericias).filter((p) => p && p.grau > 0).length,
      periciasNaoReconhecidas: naoReconhecidas,
      comoTexto,
      recursos,
      nasNotas,
      inventarioIgnorado: temConteudo(d.inventario),
      rituaisIgnorados: temConteudo(d.rituais),
    },
  }
}
