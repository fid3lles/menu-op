import { CLASSES, ORIGENS, PODERES_PARANORMAIS, type Classe, type PoderClasse, type PoderParanormal } from '@/data/catalogoHabilidades'
import { CATALOGO_RITUAIS } from '@/data/catalogoRituais'
import { CLASSES_CRIACAO, EMPENHO, ORIGENS_CRIACAO, type ClasseCriacao } from '@/data/criacao'
import { normalizar } from '@/data/itens'
import { ATRIBUTOS, PERICIAS, type Grau, type PericiaId } from '@/data/pericias'
import { ELEMENTOS_ESCOLHA, limitePE } from '@/data/rituais'
import { catalogoPoderes } from '@/features/habilidades/regras'
import { maximoPelaClasse } from '@/lib/recursosClasse'
import {
  CHARACTER_SCHEMA_VERSION,
  DESLOCAMENTO_PADRAO,
  type AttributeKey,
  type Attributes,
  type Character,
  type PericiaFicha,
} from '@/types/character'
import type { HabilidadeFicha } from '@/types/habilidades'
import type { ElementoRitual, RitualCatalogo, RitualFicha } from '@/types/rituais'

/**
 * Regras do onboarding de criação de ficha (TELA-ONBOARDING): estado do fluxo, valores calculados,
 * o que falta em cada passo (regras travadas, ON-07) e a ficha montada no fim.
 */

export const PASSOS = ['Conceito', 'Atributos', 'Origem', 'Classe', 'Perícias', 'Revisão'] as const
export const NEXS = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99]
export const ATRS: AttributeKey[] = ['agi', 'for', 'int', 'pre', 'vig']
export const EFEITO_ATRIBUTO: Record<AttributeKey, string> = {
  agi: 'Defesa e Iniciativa',
  for: 'Dano e carga',
  int: 'Perícias e rituais',
  pre: 'PE e DT de rituais',
  vig: 'PV e Fortitude',
}
/** NEX com aumento de atributo (ON-03), poder de classe e grau de treinamento. */
export const NEX_AUMENTO = [20, 50, 80, 95]
export const NEX_PODER = [15, 30, 45, 60, 75, 90]
export const NEX_GRAU = [35, 70] as const

export type ClasseId = 'combatente' | 'especialista' | 'ocultista'
/** Onde um poder é escolhido: o NEX do poder de classe ('15', '30'…), 'vers' (Versatilidade) ou 'cult' (Cultista Arrependido). */
export type Vaga = string

export interface Estado {
  nome: string
  jogador: string
  nex: number
  conceito: string
  desc: { idade: string; aparencia: string; personalidade: [string, string, string]; historico: string; objetivo: string }
  /** Pontos distribuídos na criação (começam em 1). */
  atr: Attributes
  /** Aumento de atributo em 20/50/80/95%. */
  aum: Partial<Record<number, AttributeKey>>
  origem: string | null
  /** Amnésico: as 2 perícias que o mestre definiu. */
  amn: [PericiaId | '', PericiaId | '']
  classe: ClasseId | null
  /** Ocultista: 3 rituais de 1º círculo (catalogoId). */
  rituais: string[]
  trilha: string
  /** Poder de classe por vaga (nome). Na Versatilidade, "trilha:<nome>" é o 1º poder de outra trilha. */
  pod: Record<Vaga, string>
  /** Poder paranormal por vaga (Transcender e Cultista Arrependido). */
  par: Record<Vaga, string>
  /** Treinamento em Perícia: as 2 perícias por vaga. */
  treino: Record<Vaga, [PericiaId | '', PericiaId | '']>
  /** Aprender Ritual: o ritual por vaga (catalogoId). */
  aprender: Record<Vaga, string>
  /** Ocultista: 1 ritual por NEX acima de 5% (catalogoId). */
  ritNex: string[]
  per: {
    livres: PericiaId[]
    /** Combatente: Luta ou Pontaria, Fortitude ou Reflexos. */
    pares: [PericiaId | '', PericiaId | '']
    profissao: string
    g35: PericiaId[]
    g70: PericiaId[]
    perito: PericiaId[]
  }
}

export const perVazio = (): Estado['per'] => ({ livres: [], pares: ['', ''], profissao: '', g35: [], g70: [], perito: [] })
export const novoEstado = (): Estado => ({
  nome: '',
  jogador: '',
  // Começa no NEX 0% (pessoa comum); o jogador sobe no slider.
  nex: 0,
  conceito: '',
  desc: { idade: '', aparencia: '', personalidade: ['', '', ''], historico: '', objetivo: '' },
  atr: { agi: 1, for: 1, int: 1, pre: 1, vig: 1 },
  aum: {},
  origem: null,
  amn: ['', ''],
  classe: null,
  rituais: [],
  trilha: '',
  pod: {},
  par: {},
  treino: {},
  aprender: {},
  ritNex: [],
  per: perVazio(),
})

/* ---------- Catálogos ---------- */

export const origemDe = (id: string | null) => ORIGENS.find((o) => o.id === id)
export const classeLivro = (id: string | null): Classe | undefined => CLASSES.find((c) => c.id === id)
export const nomePericia = (id: PericiaId) => PERICIAS.find((p) => p.id === id)?.nome ?? id
/**
 * Rituais da criação guardados como `catalogoId`, ou `catalogoId@elemento` nos de elemento à
 * escolha (Amaldiçoar Arma…).
 */
export const idRitual = (catalogoId: string, elemento?: ElementoRitual) => (elemento ? `${catalogoId}@${elemento}` : catalogoId)
export const catalogoIdDe = (id: string) => id.split('@')[0]
const elementoDe = (id: string) => id.split('@')[1] as ElementoRitual | undefined
export const ritualDe = (id: string): RitualCatalogo | undefined => CATALOGO_RITUAIS.find((r) => r.catalogoId === catalogoIdDe(id))
export const paranormalDe = (nome: string): PoderParanormal | undefined => PODERES_PARANORMAIS.find((p) => p.nome === nome)

/* ---------- Valores calculados ---------- */

/** Níveis de NEX (5% = 1 … 95% = 19, 99% = 20; 0% = 0). */
export const niveis = (nex: number) => (nex >= 99 ? 20 : Math.floor(nex / 5))
export const limitePeTurno = (nex: number) => (nex === 0 ? 1 : limitePE(nex))
export const pontosAtributo = (s: Estado) => (s.nex === 0 ? 3 : 4) + (ATRS.some((a) => s.atr[a] === 0) ? 1 : 0)
export const pontosGastos = (s: Estado) => ATRS.reduce((t, a) => t + Math.max(0, s.atr[a] - 1), 0)
export const pontosRestantes = (s: Estado) => pontosAtributo(s) - pontosGastos(s)
export const aumentos = (s: Estado) => NEX_AUMENTO.filter((n) => s.nex >= n)
export const podNexs = (s: Estado) => (s.nex === 0 ? [] : NEX_PODER.filter((n) => s.nex >= n))

/** Atributos finais: distribuição + aumentos por NEX. */
export function atributosFinais(s: Estado): Attributes {
  const a = { ...s.atr }
  for (const n of aumentos(s)) {
    const k = s.aum[n]
    if (k) a[k]++
  }
  return a
}

/** Classe da criação: Mundano no NEX 0% (ON-02). */
export const classeCriacao = (s: Estado): ClasseCriacao | undefined =>
  s.nex === 0 ? CLASSES_CRIACAO.mundano : s.classe ? CLASSES_CRIACAO[s.classe] : undefined

/** Vagas de poder na ordem do NEX: os poderes de classe e a Versatilidade. */
export function vagasPoder(s: Estado): Vaga[] {
  const v: Vaga[] = podNexs(s).map(String)
  if (s.nex >= 50) v.push('vers')
  return v.sort((a, b) => nexDaVaga(a) - nexDaVaga(b))
}
/** NEX em que a vaga foi ganha. */
export const nexDaVaga = (v: Vaga) => (v === 'vers' ? 50 : v === 'cult' ? 0 : Number(v))

/** Vagas com poder paranormal escolhido (Transcender e Cultista). */
export function vagasParanormais(s: Estado): Vaga[] {
  const v = vagasPoder(s).filter((x) => s.pod[x] === 'Transcender')
  if (s.origem === 'cultista_arrependido') v.unshift('cult')
  return v
}
const transcenderes = (s: Estado) => vagasPoder(s).filter((x) => s.pod[x] === 'Transcender').length
const paranormaisEscolhidos = (s: Estado) => vagasParanormais(s).map((v) => s.par[v]).filter(Boolean)

/**
 * Rituais de progressão do Ocultista: 1 por NEX acima de 5%. `ritNex` é posicional: o índice i é o
 * ritual do NEX 10% + 5%·i (vazio = ainda não escolhido).
 */
export const nRitNex = (s: Estado) => (s.nex > 5 && s.classe === 'ocultista' ? niveis(s.nex) - 1 : 0)
/** Maior círculo que o Ocultista lança no NEX (2º em 25%, 3º em 55%, 4º em 85%). */
export const circuloMax = (nex: number) => (nex >= 85 ? 4 : nex >= 55 ? 3 : nex >= 25 ? 2 : 1)
/** NEX em que o Ocultista ganha o ritual de progressão de índice i (o último é o do NEX 99%). */
export const nexDoRitual = (i: number) => Math.min(99, 10 + 5 * i)
/** Círculo máximo do Aprender Ritual (1º; 2º em 45%; 3º em 75%). */
export const circuloAprender = (nex: number) => (nex >= 75 ? 3 : nex >= 45 ? 2 : 1)

export type FontePericia = 'origem' | 'classe' | 'poder' | 'livre'

/** Perícias da origem (Amnésico: as que o mestre definiu). */
export function periciasOrigem(s: Estado): PericiaId[] {
  if (!s.origem) return []
  if (s.origem === 'amnesico') return s.amn.filter((x): x is PericiaId => !!x)
  return ORIGENS_CRIACAO[s.origem]?.pericias ?? []
}
export const periciasClasseFixas = (s: Estado): PericiaId[] => classeCriacao(s)?.fixas ?? []
export const periciasPares = (s: Estado): PericiaId[] =>
  classeCriacao(s)?.pares.length ? s.per.pares.filter((x): x is PericiaId => !!x) : []
/** Perícias do Treinamento em Perícia escolhido no passo 4. */
export function periciasPoder(s: Estado): PericiaId[] {
  return vagasPoder(s)
    .filter((v) => s.pod[v] === 'Treinamento em Perícia')
    .flatMap((v) => (s.treino[v] ?? []).filter((x): x is PericiaId => !!x))
}

/** Perícias da classe que repetem as da origem: viram uma livre a mais. */
export function repetidas(s: Estado) {
  const o = periciasOrigem(s)
  return [...periciasClasseFixas(s), ...periciasPares(s)].filter((x) => o.includes(x)).length
}
export function livresTotal(s: Estado) {
  const c = classeCriacao(s)
  if (!c) return 0
  return Math.max(0, c.livres + atributosFinais(s).int + repetidas(s))
}

/** Perícias treinadas e de onde vêm (a primeira fonte vale). */
export function treinadas(s: Estado): Map<PericiaId, FontePericia> {
  const t = new Map<PericiaId, FontePericia>()
  const por = (ids: PericiaId[], f: FontePericia) => ids.forEach((x) => !t.has(x) && t.set(x, f))
  por(periciasOrigem(s), 'origem')
  por(periciasClasseFixas(s), 'classe')
  por(periciasPares(s), 'classe')
  por(periciasPoder(s), 'poder')
  por(s.per.livres, 'livre')
  return t
}
export const nGraus = (s: Estado) => {
  const c = classeCriacao(s)
  return c && c.graus ? Math.max(0, c.graus + atributosFinais(s).int) : 0
}
export function grauDe(s: Estado, id: PericiaId): Grau {
  if (!treinadas(s).has(id)) return 0
  const g = 5 + (s.nex >= 35 && s.per.g35.includes(id) ? 5 : 0) + (s.nex >= 70 && s.per.g70.includes(id) ? 5 : 0)
  return Math.min(15, g) as Grau
}
/** Abas de perícias que valem para esta ficha. */
export function abasPericias(s: Estado): { id: 'tr' | 'g35' | 'g70' | 'perito'; nome: string }[] {
  const abas: { id: 'tr' | 'g35' | 'g70' | 'perito'; nome: string }[] = [{ id: 'tr', nome: 'Treinadas' }]
  if (s.nex >= 35 && nGraus(s)) abas.push({ id: 'g35', nome: 'Grau 35%' })
  if (s.nex >= 70 && nGraus(s)) abas.push({ id: 'g70', nome: 'Grau 70%' })
  if (s.nex > 0 && s.classe === 'especialista') abas.push({ id: 'perito', nome: 'Perito' })
  return abas
}

export interface Recursos {
  pv: number
  pe: number
  san: number
}

/** PV, PE e SAN máximos (ON-04): classe por NEX, VIG/PRE, origem e poderes. */
export function recursos(s: Estado): Recursos | null {
  const c = classeCriacao(s)
  if (!c) return null
  const a = atributosFinais(s)
  const n = niveis(s.nex)
  let pv: number, pe: number, san: number
  if (s.nex === 0) {
    pv = c.pv + a.vig
    pe = c.pe + a.pre
    san = c.san
  } else {
    pv = maximoPelaClasse(c.id, 'pv', a, s.nex) ?? 1
    pe = maximoPelaClasse(c.id, 'pe', a, s.nex) ?? 1
    san = maximoPelaClasse(c.id, 'san', a, s.nex) ?? 1
    // Transcender: não ganha SAN naquele NEX.
    san -= transcenderes(s) * (c.id === 'combatente' ? 3 : c.id === 'especialista' ? 4 : 5)
  }
  if (s.origem === 'cultista_arrependido') san -= Math.ceil(c.san / 2)
  if (s.origem === 'desgarrado') pv += n
  if (s.origem === 'vitima') san += n
  if (s.origem === 'universitario') pe += 1 + (n > 1 ? Math.floor((n - 1) / 2) : 0)
  const par = paranormaisEscolhidos(s)
  if (par.includes('Sangue de Ferro')) pv += 2 * n
  if (par.includes('Potencial Aprimorado')) pe += n
  return { pv: Math.max(1, pv), pe: Math.max(1, pe), san: Math.max(1, san) }
}

/* ---------- Pré-requisitos dos poderes ---------- */

const SIGLA: Record<string, AttributeKey> = { agi: 'agi', for: 'for', int: 'int', pre: 'pre', vig: 'vig' }
const ELEMENTO: Record<string, ElementoRitual> = {
  conhecimento: 'conhecimento',
  energia: 'energia',
  morte: 'morte',
  sangue: 'sangue',
}

/** Perícias exigidas pelo pré-requisito ("treinado em Percepção e Tática" → todas; "Luta ou Pontaria" → uma). */
export function periciasDoPrereq(prereq?: string): { todas: PericiaId[]; uma: PericiaId[] } {
  const out = { todas: [] as PericiaId[], uma: [] as PericiaId[] }
  const m = /treinado em ([^,]+)/i.exec(prereq ?? '')
  if (!m) return out
  const ou = / ou /i.test(m[1])
  const ids = m[1]
    .split(/ e | ou /i)
    .map((n) => PERICIAS.find((p) => normalizar(p.nome) === normalizar(n.trim()))?.id)
    .filter((x): x is PericiaId => !!x)
  if (ou) out.uma = ids
  else out.todas = ids
  return out
}

/**
 * O que falta para o poder escolhido na vaga (atributo, NEX, poder, elemento). Perícias exigidas
 * são conferidas no passo 5, depois que as treinadas estão escolhidas.
 */
export function faltaPrereq(s: Estado, prereq: string | undefined, vaga: Vaga): string | null {
  if (!prereq) return null
  const a = atributosFinais(s)
  const nex = nexDaVaga(vaga)
  for (const parte of prereq.split(',').map((x) => x.trim())) {
    let m = /^(Agi|For|Int|Pre|Vig) (\d)$/i.exec(parte)
    if (m) {
      const k = SIGLA[m[1].toLowerCase()]
      if (a[k] < Number(m[2])) return `${ATRIBUTOS[k].nome} ${m[2]}`
      continue
    }
    m = /^NEX (\d+)%$/i.exec(parte)
    if (m) {
      if (Math.max(nex, 0) < Number(m[1]) && vaga !== 'cult') return `NEX ${m[1]}%`
      if (vaga === 'cult' && s.nex < Number(m[1])) return `NEX ${m[1]}%`
      continue
    }
    m = /^(Conhecimento|Energia|Morte|Sangue) (\d)$/i.exec(parte)
    if (m) {
      const el = ELEMENTO[normalizar(m[1])]
      // Poderes paranormais do elemento escolhidos antes desta vaga.
      const antes = vagasParanormais(s).filter((v) => v !== vaga && nexDaVaga(v) <= nex)
      const qtd = antes.filter((v) => paranormalDe(s.par[v])?.elemento === el).length
      if (qtd < Number(m[2])) return `${m[1]} ${m[2]} (poderes de ${m[1]} antes)`
      continue
    }
    if (/^treinado em/i.test(parte)) continue
    // Outro poder: precisa ter sido escolhido numa vaga anterior.
    const nome = parte.replace(/\s*\(.*\)$/, '')
    const tem = vagasPoder(s).some((v) => v !== vaga && nexDaVaga(v) <= nex && s.pod[v] === nome)
    if (!tem) return parte
  }
  return null
}

/** Poderes de classe da classe escolhida. */
export const poderesClasse = (s: Estado): PoderClasse[] => classeLivro(s.classe)?.poderes ?? []
/** Poderes que podem repetir (os outros só uma vez). */
export const REPETIVEIS = ['Transcender', 'Treinamento em Perícia']

/** O que o NEX escolhido acrescenta à criação (dica do passo 1). */
export function adicionaisNex(nex: number): string[] {
  if (nex === 0) return []
  const itens = ['classe (Combatente, Especialista ou Ocultista)', '4 pontos de atributo']
  if (nex >= 10) itens.push('trilha')
  const pod = NEX_PODER.filter((n) => nex >= n).length
  if (pod) itens.push(`${pod} ${pod === 1 ? 'poder' : 'poderes'} de classe`)
  if (nex >= 50) itens.push('Versatilidade')
  const aum = NEX_AUMENTO.filter((n) => nex >= n).length
  if (aum) itens.push(`${aum} ${aum === 1 ? 'aumento' : 'aumentos'} de atributo`)
  const g = NEX_GRAU.filter((n) => nex >= n).length
  if (g) itens.push(`${g} ${g === 1 ? 'grau' : 'graus'} de treinamento`)
  if (nex > 5) itens.push(`Ocultista: +${niveis(nex) - 1} ${niveis(nex) - 1 === 1 ? 'ritual' : 'rituais'}`)
  return itens
}

/* ---------- O que falta (regras travadas, ON-07) ---------- */

const plural = (n: number, um: string, varios: string) => `${n} ${n === 1 ? um : varios}`

export function falta(s: Estado, passo: number): string | null {
  if (passo === 0) {
    const faltam = [!s.nome.trim() && 'Nome do personagem', !s.jogador.trim() && 'Nome do jogador'].filter(Boolean)
    return faltam.length ? `Campos obrigatórios: ${faltam.join(', ')}` : null
  }
  if (passo === 1) {
    const r = pontosRestantes(s)
    if (r > 0) return `${r === 1 ? 'Falta' : 'Faltam'} ${plural(r, 'ponto', 'pontos')} de atributo`
    if (r < 0) return `Passou ${plural(-r, 'ponto', 'pontos')} de atributo`
    const f = aumentos(s).filter((n) => !s.aum[n]).length
    if (f) return `${f === 1 ? 'Falta' : 'Faltam'} ${plural(f, 'ponto', 'pontos')} de atributo do NEX`
    const fa = atributosFinais(s)
    const x = ATRS.find((k) => fa[k] > 5)
    return x ? `${ATRIBUTOS[x].nome} passou de 5` : null
  }
  if (passo === 2) {
    if (!s.origem) return 'Escolha a origem'
    if (s.origem === 'amnesico' && (!s.amn[0] || !s.amn[1] || s.amn[0] === s.amn[1]))
      return 'Marque as 2 perícias definidas pelo mestre'
    if (s.origem === 'cultista_arrependido') {
      if (!s.par.cult) return 'Escolha o poder paranormal do Cultista Arrependido'
      const p = faltaPar(s, 'cult')
      if (p) return p
    }
    return null
  }
  if (passo === 3) {
    if (s.nex === 0) return null
    if (!s.classe) return 'Escolha a classe'
    if (s.classe === 'ocultista' && s.rituais.length !== 3) {
      const r = 3 - s.rituais.length
      return r > 0 ? `Escolha ${plural(r, 'ritual', 'rituais')} de 1º círculo` : 'Escolha só 3 rituais de 1º círculo'
    }
    if (s.nex >= 10 && !s.trilha) return 'Escolha a trilha (NEX 10%)'
    for (const v of vagasPoder(s)) {
      const nome = s.pod[v]
      const rot = v === 'vers' ? 'a Versatilidade (NEX 50%)' : `o poder de classe do NEX ${v}%`
      if (!nome) return `Escolha ${rot}`
      const p = pendenciaVaga(s, v)
      if (p) return p
    }
    for (let i = 0; i < nRitNex(s); i++) if (!s.ritNex[i]) return `Escolha o ritual do NEX ${nexDoRitual(i)}%`
    return null
  }
  if (passo === 4) {
    const c = classeCriacao(s)
    if (!c) return 'Escolha a classe antes'
    if (c.pares.length && (!s.per.pares[0] || !s.per.pares[1])) return 'Escolha Luta ou Pontaria e Fortitude ou Reflexos'
    const l = livresTotal(s) - s.per.livres.length
    if (l > 0) return `Faltam ${plural(l, 'perícia livre', 'perícias livres')}`
    if (l < 0) return `Passou ${plural(-l, 'perícia', 'perícias')}`
    const t = treinadas(s)
    if (t.has('profissao') && !s.per.profissao.trim()) return 'Diga a especialidade de Profissão'
    for (const g of NEX_GRAU) {
      if (s.nex < g || !nGraus(s)) continue
      const lista = g === 35 ? s.per.g35 : s.per.g70
      const max = Math.min(nGraus(s), t.size)
      if (lista.length < max) return `Grau ${g}%: faltam ${plural(max - lista.length, 'perícia', 'perícias')}`
    }
    if (s.nex > 0 && s.classe === 'especialista' && s.per.perito.length < 2) return 'Escolha as 2 perícias do Perito'
    // Poderes que exigem perícias treinadas (passo 4).
    for (const v of vagasPoder(s)) {
      const poder = poderesClasse(s).find((p) => p.nome === s.pod[v])
      const pr = periciasDoPrereq(poder?.prereq)
      const semTodas = pr.todas.filter((x) => !t.has(x))
      if (semTodas.length) return `${poder!.nome} requer treinado em ${semTodas.map(nomePericia).join(' e ')}`
      if (pr.uma.length && !pr.uma.some((x) => t.has(x)))
        return `${poder!.nome} requer treinado em ${pr.uma.map(nomePericia).join(' ou ')}`
    }
    return null
  }
  return null
}

/** O que falta num poder já escolhido na vaga (pré-requisito, complemento), ou null. */
export function pendenciaVaga(s: Estado, v: Vaga): string | null {
  const nome = s.pod[v]
  if (!nome || nome.startsWith('trilha:')) return null
  const poder = poderesClasse(s).find((p) => p.nome === nome)
  const fp = faltaPrereq(s, poder?.prereq, v)
  if (fp) return `${nome} requer ${fp}`
  if (nome === 'Transcender') {
    if (!s.par[v]) return `Escolha o poder paranormal do Transcender (${v === 'vers' ? '50' : v}%)`
    const p = faltaPar(s, v)
    if (p) return p
  }
  if (nome === 'Treinamento em Perícia') {
    const t = s.treino[v] ?? ['', '']
    if (!t[0] || !t[1] || t[0] === t[1]) return `Treinamento em Perícia (${v === 'vers' ? '50' : v}%): escolha 2 perícias`
  }
  return null
}

/** O que falta no poder paranormal da vaga (pré-requisito e o ritual do Aprender Ritual). */
function faltaPar(s: Estado, v: Vaga): string | null {
  const p = paranormalDe(s.par[v])
  if (!p) return null
  const fp = faltaPrereq(s, p.prereq, v)
  if (fp) return `${p.nome} requer ${fp}`
  if (p.nome === 'Aprender Ritual' && !s.aprender[v]) return 'Escolha o ritual do Aprender Ritual'
  return null
}

/** Primeiro passo incompleto antes de `ate`, ou -1. */
export function primeiroIncompleto(s: Estado, ate: number) {
  for (let i = 0; i < ate; i++) if (falta(s, i)) return i
  return -1
}

/* ---------- Mudanças que limpam escolhas seguintes ---------- */

/** Ajusta o estado ao novo NEX; devolve o aviso, se limpou algo. */
export function mudarNex(s: Estado, nex: number): string | null {
  const antes = s.nex
  s.nex = nex
  let aviso: string | null = null
  if ((antes === 0) !== (nex === 0)) {
    const tinha = pontosGastos(s) > 0 || ATRS.some((a) => s.atr[a] === 0) || !!s.classe || s.per.livres.length > 0
    s.atr = { agi: 1, for: 1, int: 1, pre: 1, vig: 1 }
    s.classe = null
    s.rituais = []
    s.trilha = ''
    s.per = perVazio()
    if (tinha) aviso = 'Mudar de/para NEX 0% limpou atributos, classe e perícias'
  }
  for (const k of Object.keys(s.aum)) if (Number(k) > nex) delete s.aum[Number(k)]
  const vagas = new Set([...vagasPoder(s), 'cult'])
  for (const obj of [s.pod, s.par, s.treino, s.aprender] as Record<string, unknown>[])
    for (const k of Object.keys(obj)) if (!vagas.has(k)) delete obj[k]
  if (nex < 10) s.trilha = ''
  s.ritNex = s.ritNex.slice(0, nRitNex(s))
  if (nex < 35) s.per.g35 = []
  if (nex < 70) s.per.g70 = []
  return aviso
}

/** Trocar a classe limpa trilha, poderes, rituais e perícias. */
export function mudarClasse(s: Estado, classe: ClasseId): string | null {
  if (s.classe === classe) return null
  const tinha = !!s.classe
  s.classe = classe
  s.rituais = []
  s.trilha = ''
  s.pod = {}
  const cult = s.par.cult
  const aprCult = s.aprender.cult
  s.par = cult ? { cult } : {}
  s.aprender = aprCult ? { cult: aprCult } : {}
  s.treino = {}
  s.ritNex = []
  s.per = perVazio()
  return tinha ? 'Trocar a classe limpou trilha, poderes, rituais e perícias' : null
}

export function mudarOrigem(s: Estado, origem: string) {
  if (s.origem === origem) return
  s.origem = origem
  s.amn = ['', '']
  if (origem !== 'cultista_arrependido') {
    delete s.par.cult
    delete s.aprender.cult
  }
  const prof = ORIGENS_CRIACAO[origem]?.profissao
  if (prof && !s.per.profissao) s.per.profissao = prof
  limparPericias(s)
}

/** Tira das livres, graus e Perito o que deixou de valer. */
export function limparPericias(s: Estado) {
  const fixas = new Set([...periciasOrigem(s), ...periciasClasseFixas(s), ...periciasPares(s), ...periciasPoder(s)])
  s.per.livres = s.per.livres.filter((x) => !fixas.has(x))
  const t = treinadas(s)
  s.per.g35 = s.per.g35.filter((x) => t.has(x))
  s.per.g70 = s.per.g70.filter((x) => t.has(x))
  s.per.perito = s.per.perito.filter((x) => t.has(x))
}

export const algoPreenchido = (s: Estado) => !!(s.nome.trim() || s.origem || s.classe || pontosGastos(s))

/* ---------- A ficha criada ---------- */

const slug = (t: string) => normalizar(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export function ritualFicha(id: string): RitualFicha | null {
  const c = ritualDe(id)
  if (!c) return null
  return { ...structuredClone(c), id: crypto.randomUUID(), elemento: c.elementoEscolhido ? (elementoDe(id) ?? ELEMENTOS_ESCOLHA[0]) : c.elemento }
}

/** Habilidades escolhidas (as automáticas de origem, classe e trilha entram sozinhas pela ficha). */
export function habilidadesEscolhidas(s: Estado): HabilidadeFicha[] {
  const out: HabilidadeFicha[] = []
  if (s.nex === 0) {
    out.push({ id: crypto.randomUUID(), nome: EMPENHO.nome, fonte: 'classe', subtitulo: 'Mundano', nexGanho: 0, custoPe: EMPENHO.custoPe, efeito: EMPENHO.efeito, pagina: EMPENHO.pagina })
  }
  const catalogo = catalogoPoderes(classeLivro(s.classe))
  const paranormal = (v: Vaga, subtitulo: string) => {
    const p = catalogo.find((c) => c.fonte === 'paranormal' && c.nome === s.par[v])
    if (p) out.push({ ...structuredClone(p), id: crypto.randomUUID(), subtitulo, nexGanho: nexDaVaga(v) })
  }
  if (s.origem === 'cultista_arrependido') paranormal('cult', 'Cultista Arrependido')
  for (const v of vagasPoder(s)) {
    const nome = s.pod[v]
    if (!nome) continue
    if (nome.startsWith('trilha:')) {
      const trilha = classeLivro(s.classe)?.trilhas.find((t) => t.nome === nome.slice(7))
      const p = trilha?.poderes[0]
      if (trilha && p)
        out.push({ id: crypto.randomUUID(), catalogoId: `trilha:${slug(trilha.nome)}:${slug(p.nome)}`, nome: p.nome, fonte: 'trilha', subtitulo: `${trilha.nome} · Versatilidade`, nexGanho: 50, efeito: p.efeito, pagina: trilha.pagina })
      continue
    }
    const c = catalogo.find((x) => x.fonte === 'classe' && x.nome === nome)
    if (c) out.push({ ...structuredClone(c), id: crypto.randomUUID(), nexGanho: nexDaVaga(v) })
    if (nome === 'Transcender') paranormal(v, 'Transcender')
  }
  return out
}

/** Rituais da criação: os 3 iniciais, os de progressão e os do Aprender Ritual. */
export function rituaisEscolhidos(s: Estado): string[] {
  const ids = [...(s.classe === 'ocultista' && s.nex > 0 ? s.rituais : []), ...s.ritNex.filter(Boolean)]
  for (const v of vagasParanormais(s)) if (s.par[v] === 'Aprender Ritual' && s.aprender[v]) ids.push(s.aprender[v])
  return ids
}

/** Monta a ficha (passo 6 → "Criar ficha"). Recursos começam cheios. */
export function montarFicha(s: Estado): Character {
  const agora = new Date().toISOString()
  const atributos = atributosFinais(s)
  const t = treinadas(s)
  const pericias: Partial<Record<PericiaId, PericiaFicha>> = {}
  for (const id of t.keys()) pericias[id] = { grau: grauDe(s, id) }
  const r = recursos(s) ?? { pv: 1, pe: 1, san: 1 }
  const c = classeCriacao(s)
  const notas: string[] = []
  if (t.has('profissao') && s.per.profissao.trim()) notas.push(`Profissão: ${s.per.profissao.trim()}`)
  if (s.per.perito.length) notas.push(`Perito: ${s.per.perito.map(nomePericia).join(', ')}`)
  if (s.nex === 0) notas.push('NEX 0% (regra opcional): pessoa comum, classe Mundano.')
  const d = s.desc
  const descricao = {
    idade: d.idade.trim() ? Number(d.idade) || undefined : undefined,
    aparencia: d.aparencia.trim() || undefined,
    personalidade: d.personalidade.map((x) => x.trim()).filter(Boolean).length ? d.personalidade.map((x) => x.trim()).filter(Boolean) : undefined,
    historico: d.historico.trim() || undefined,
    objetivo: d.objetivo.trim() || undefined,
  }
  return {
    schemaVersion: CHARACTER_SCHEMA_VERSION,
    id: crypto.randomUUID(),
    nome: s.nome.trim(),
    jogador: s.jogador.trim() || undefined,
    classe: c?.nome,
    origem: origemDe(s.origem)?.nome,
    trilha: s.trilha || undefined,
    nex: s.nex,
    deslocamento: DESLOCAMENTO_PADRAO,
    atributos,
    pericias,
    recursos: { pv: { atual: r.pv, max: r.pv }, pe: { atual: r.pe, max: r.pe }, san: { atual: r.san, max: r.san } },
    defesa: {},
    inventario: [],
    rituais: rituaisEscolhidos(s).map(ritualFicha).filter((x): x is RitualFicha => !!x),
    habilidades: habilidadesEscolhidas(s),
    conceito: s.conceito.trim() || undefined,
    descricao: Object.values(descricao).some((v) => v != null) ? descricao : undefined,
    notas: notas.join('\n') || undefined,
    criadoEm: agora,
    atualizadoEm: agora,
  }
}
