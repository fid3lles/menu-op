/**
 * Formas de ataque da ficha (TELA-COMBATE, seção 4): armas do Inventário (+ Desarmado), rituais
 * que causam dano, habilidades com dano, itens que causam dano (explosivos, paranormais) e curas.
 * Tudo calculado da ficha; nada é guardado à parte.
 */
import { DANO_RITUAIS, danoDoTexto, type DanoForma } from '@/data/danoRituais'
import { normalizar, valoresDe } from '@/data/itens'
import { CUSTO_CIRCULO, limitePE } from '@/data/rituais'
import { classeDe, custoAtual, habilidadesDaFicha } from '@/features/habilidades/regras'
import { NEX_PADRAO, type AttributeKey, type Character } from '@/types/character'
import type { HabilidadeFicha } from '@/types/habilidades'
import type { Alcance, ItemInventario, TipoArma } from '@/types/itens'
import type { Circulo, ElementoRitual, RitualFicha } from '@/types/rituais'

export type GrupoAtaque = 'arma' | 'ritual' | 'habilidade' | 'outro' | 'cura'
export type NomeForma = 'normal' | 'discente' | 'verdadeiro'

export const GRUPOS_ATAQUE: { id: GrupoAtaque; nome: string }[] = [
  { id: 'arma', nome: 'Armas' },
  { id: 'ritual', nome: 'Rituais' },
  { id: 'habilidade', nome: 'Habilidades' },
  { id: 'outro', nome: 'Outros' },
  { id: 'cura', nome: 'Cura' },
]

interface Base {
  id: string
  grupo: GrupoAtaque
  nome: string
  /** Linha pequena sob o nome na lista. */
  sub?: string
  elemento?: ElementoRitual
  pagina?: number
}

export interface FormaArma extends Base {
  tipo: 'arma'
  item?: ItemInventario
  tipoArma: TipoArma
  dano: string
  danoSecundario?: string
  margem: number
  mult: number
  tipoDano: string
  alcance?: Alcance
  agil: boolean
  automatica: boolean
  arremessavel: boolean
  proficiente: boolean
  /** Bônus de ataque das melhorias (Certeira/Alongada +2). */
  bonusAtaque: number
  melhorias: string[]
  desarmado?: boolean
  /** Artista Marcial: o desarmado já causa dano letal. */
  letalPadrao?: boolean
}

export interface OpcaoForma extends DanoForma {
  pe: number
  /** Motivo de bloqueio (círculo ou afinidade que o personagem não tem). */
  bloqueio?: string
}

export interface FormaRitual extends Base {
  tipo: 'ritual'
  ritual: RitualFicha
  elemento: ElementoRitual
  circulo: Circulo
  cura: boolean
  formas: Partial<Record<NomeForma, OpcaoForma>>
}

export interface FormaHabilidade extends Base {
  tipo: 'habilidade'
  habilidade: HabilidadeFicha
  custoPe: number
  dano: string
  tipoDano?: string
  cura: boolean
}

export interface FormaItem extends Base {
  tipo: 'outro'
  item: ItemInventario
  dano: string
  tipoDano?: string
  /** Texto da resistência (ex.: "Reflexos reduz à metade") e o atributo da DT ("DT Agi"). */
  resistencia?: string
  atributoDt?: AttributeKey
  consumivel: boolean
}

export type FormaAtaque = FormaArma | FormaRitual | FormaHabilidade | FormaItem

/** O que um modificador soma na rolagem. */
export interface EfeitoMod {
  /** Bônus fixo no teste de ataque. */
  ataque?: number
  /** Bônus fixo no dano. */
  dano?: number
  /** Dados extras de dano (não multiplicam no crítico). */
  dados?: string
  /** Aumento da margem de ameaça (19 → 17 com +2). */
  margem?: number
  /** Aumento do multiplicador de crítico. */
  mult?: number
}

export interface FormaMod extends EfeitoMod {
  efeito: string
  bloqueio?: string
}

/**
 * Habilidade, poder ou ritual da ficha que altera a rolagem da forma selecionada (seção Customizar).
 * Passivos entram sempre; os outros são alternadores. Rituais de reforço (Amaldiçoar Arma, Arma Atroz,
 * Ódio Incontrolável) são efeitos já conjurados: ligar não gasta PE, só aplica o bônus da forma escolhida.
 */
export interface Modificador extends EfeitoMod {
  id: string
  nome: string
  fonte: 'Habilidade' | 'Poder' | 'Ritual'
  efeito: string
  pe: number
  /** Rolagem em que o PE é descontado. */
  pagoNo: 'ataque' | 'dano'
  passivo?: boolean
  /** Ataque Especial: bônus que vai no ataque ou no dano, à escolha. */
  especial?: number
  /** Rituais de reforço: efeito por forma. */
  formas?: Partial<Record<NomeForma, FormaMod>>
  elemento?: ElementoRitual
}

/* ---------- Regras auxiliares ---------- */

const ATRIBUTO_POR_SIGLA: Record<string, AttributeKey> = { agi: 'agi', for: 'for', int: 'int', pre: 'pre', vig: 'vig' }

/** Maior círculo de ritual acessível pelo NEX (1º; 2º no 25%; 3º no 55%; 4º no 85%). */
export const circuloMaximo = (nex: number): Circulo => (nex >= 85 ? 4 : nex >= 55 ? 3 : nex >= 25 ? 2 : 1)

const temHabilidade = (habs: HabilidadeFicha[], nome: string) => habs.some((h) => normalizar(h.nome) === normalizar(nome))

/** Proficiência com armas: todos têm simples; combatentes também táticas (pesadas só por poder). */
function proficiente(c: Character, prof: string | undefined, habs: HabilidadeFicha[]) {
  if (!prof || prof === 'simples') return true
  const classe = classeDe(c.classe)?.id
  if (prof === 'tatica') return classe === 'combatente' || temHabilidade(habs, 'Proficiência com armas táticas')
  return temHabilidade(habs, 'Proficiência com armas pesadas') || temHabilidade(habs, 'Armamento Pesado')
}

const MELHORIA_ATAQUE = ['certeira', 'alongada']

function formaDeArma(c: Character, item: ItemInventario, habs: HabilidadeFicha[]): FormaArma | null {
  const a = item.arma
  if (!a) return null
  const v = valoresDe(item)
  const habArma = a.habilidades ?? []
  const nomesMelhorias = item.melhorias.map((m) => m.nome)
  const bonusAtaque = item.melhorias.some((m) => MELHORIA_ATAQUE.includes(m.id ?? normalizar(m.nome))) ? 2 : 0
  const ehProf = proficiente(c, a.proficiencia, habs)
  return {
    id: `arma:${item.id}`,
    tipo: 'arma',
    grupo: 'arma',
    nome: item.nome,
    sub: `${{ corpo_a_corpo: 'Corpo a corpo', disparo: 'Disparo', fogo: 'Arma de fogo' }[a.tipo]}${ehProf ? '' : ' · sem proficiência'}`,
    item,
    tipoArma: a.tipo,
    dano: v.dano ?? '1d4',
    danoSecundario: v.danoSecundario,
    margem: v.criticoMargem ?? 20,
    mult: v.criticoMult ?? 2,
    tipoDano: item.tipoDano ?? (a.tipo === 'fogo' ? 'Balístico' : 'Impacto'),
    alcance: v.alcance,
    agil: habArma.includes('agil'),
    automatica: habArma.includes('automatica') || item.melhorias.some((m) => (m.id ?? normalizar(m.nome)).includes('ferrolho')),
    arremessavel: habArma.includes('arremessavel'),
    proficiente: ehProf,
    bonusAtaque,
    melhorias: nomesMelhorias,
  }
}

/** Desarmado (CB-06): sempre na lista. Artista Marcial troca o dado e torna letal e ágil. */
function desarmado(c: Character, habs: HabilidadeFicha[]): FormaArma {
  const nex = c.nex ?? NEX_PADRAO
  const marcial = temHabilidade(habs, 'Artista Marcial')
  return {
    id: 'arma:desarmado',
    tipo: 'arma',
    grupo: 'arma',
    nome: 'Desarmado',
    sub: marcial ? 'Artista Marcial' : 'Sempre disponível',
    tipoArma: 'corpo_a_corpo',
    dano: marcial ? (nex >= 70 ? '1d10' : nex >= 35 ? '1d8' : '1d6') : '1d3',
    margem: 20,
    mult: 2,
    tipoDano: marcial ? 'Impacto' : 'Impacto (não letal)',
    agil: marcial,
    automatica: false,
    arremessavel: false,
    proficiente: true,
    bonusAtaque: 0,
    melhorias: [],
    desarmado: true,
    letalPadrao: marcial,
  }
}

const REQ_CIRCULO = /(\d)º\s*círculo/i

function opcaoForma(base: number, extra: number, dano: DanoForma | undefined, requisito: string | undefined, maxCirc: number): OpcaoForma | undefined {
  if (!dano) return undefined
  let bloqueio: string | undefined
  const m = requisito && REQ_CIRCULO.exec(requisito)
  if (m && Number(m[1]) > maxCirc) bloqueio = `Requer ${m[1]}º círculo`
  else if (requisito && /afinidade/i.test(requisito)) bloqueio = `Requer ${requisito.replace(/^requer\s+/i, '')}`
  return { ...dano, pe: base + extra, bloqueio }
}

function formaDeRitual(r: RitualFicha, nex: number): FormaRitual | null {
  const tabela = r.catalogoId ? DANO_RITUAIS[r.catalogoId] : undefined
  const elemento = r.elemento
  let cura = !!tabela?.cura
  let normal = tabela?.normal
  let discente = tabela?.discente
  let verdadeiro = tabela?.verdadeiro
  // Do catálogo, só os rituais da tabela causam dano/cura; os outros (buffs, controle) ficam fora.
  if (r.catalogoId && !tabela) return null
  if (!tabela) {
    const lido = danoDoTexto(r.efeito)
    if (!lido) return null
    cura = lido.cura
    normal = { dano: lido.dano, tipo: lido.tipo }
    const d = danoDoTexto(r.discente?.efeito)
    const v = danoDoTexto(r.verdadeiro?.efeito)
    if (d) discente = { dano: d.dano, tipo: d.tipo ?? lido.tipo }
    if (v) verdadeiro = { dano: v.dano, tipo: v.tipo ?? lido.tipo }
  }
  const base = CUSTO_CIRCULO[r.circulo]
  const maxCirc = circuloMaximo(nex)
  const formas: FormaRitual['formas'] = {
    normal: opcaoForma(base, 0, normal, undefined, maxCirc),
    discente: r.discente ? opcaoForma(base, r.discente.peExtra, discente, r.discente.requisito, maxCirc) : undefined,
    verdadeiro: r.verdadeiro ? opcaoForma(base, r.verdadeiro.peExtra, verdadeiro, r.verdadeiro.requisito, maxCirc) : undefined,
  }
  if (!formas.normal && !formas.discente && !formas.verdadeiro) return null
  return {
    id: `ritual:${r.id}`,
    tipo: 'ritual',
    grupo: cura ? 'cura' : 'ritual',
    nome: r.nome,
    sub: `${r.circulo}º círculo`,
    ritual: r,
    elemento,
    circulo: r.circulo,
    cura,
    formas,
    pagina: r.pagina,
  }
}

/** Custo de uma habilidade: o do NEX atual, ou o primeiro "N PE" do texto. */
function custoHabilidade(h: HabilidadeFicha, nex: number) {
  const c = custoAtual(h, nex)
  if (c != null) return c
  const m = /(\d+)\s*PE\b/.exec(h.efeito)
  return m ? Number(m[1]) : 0
}

function formaDeHabilidade(h: HabilidadeFicha, nex: number): FormaHabilidade | null {
  // Habilidades que só somam num ataque viram modificadores, não linhas.
  if (['ataque especial', 'ataque furtivo'].includes(normalizar(h.nome))) return null
  const cura = /(?:recupera|cura)\s+(\d+d\d+(?:\s*\+\s*\d+)?)\s*PV/i.exec(h.efeito)
  const dano = !cura && /causa(?:m)?\s+(\d+d\d+(?:\s*\+\s*\d+)?)\s+(?:pontos\s+)?de\s+dano(?:\s+de\s+([A-Za-zÀ-ú]+))?/i.exec(h.efeito)
  if (!cura && !dano) return null
  return {
    id: `hab:${h.id}`,
    tipo: 'habilidade',
    grupo: cura ? 'cura' : 'habilidade',
    nome: h.nome,
    sub: h.subtitulo ?? undefined,
    habilidade: h,
    custoPe: custoHabilidade(h, nex),
    dano: (cura ? cura[1] : (dano as RegExpExecArray)[1]).replace(/\s+/g, ''),
    tipoDano: dano ? dano[2] : undefined,
    cura: !!cura,
    elemento: h.elemento,
    pagina: h.pagina,
  }
}

const RESISTENCIA_ITEM = /\(([A-Za-zÀ-ú]+)\s+DT\s+(Agi|For|Int|Pre|Vig)\s+([^)]*)\)/i

function formaDeItem(item: ItemInventario): FormaItem | null {
  if (item.grupo === 'arma' || !item.dano) return null
  const r = item.descricao ? RESISTENCIA_ITEM.exec(item.descricao) : null
  return {
    id: `item:${item.id}`,
    tipo: 'outro',
    grupo: 'outro',
    nome: item.nome,
    sub: item.grupo === 'explosivo' ? 'Consumível' : undefined,
    item,
    dano: item.dano,
    tipoDano: item.tipoDano,
    resistencia: r ? `${r[1]} ${r[3].replace(/^metade/i, 'reduz à metade').trim()}` : undefined,
    atributoDt: r ? ATRIBUTO_POR_SIGLA[r[2].toLowerCase()] : undefined,
    consumivel: item.grupo === 'explosivo',
    elemento: item.elemento ? (normalizar(item.elemento) as ElementoRitual) : undefined,
  }
}

/** Todas as formas de ataque da ficha, na ordem dos grupos. */
export function formasDeAtaque(c: Character): FormaAtaque[] {
  const nex = c.nex ?? NEX_PADRAO
  const habs = habilidadesDaFicha(c)
  const inv = c.inventario ?? []
  const todas: FormaAtaque[] = [
    ...inv.map((i) => formaDeArma(c, i, habs)).filter((f): f is FormaArma => !!f),
    desarmado(c, habs),
    ...(c.rituais ?? []).map((r) => formaDeRitual(r, nex)).filter((f): f is FormaRitual => !!f),
    ...habs.map((h) => formaDeHabilidade(h, nex)).filter((f): f is FormaHabilidade => !!f),
    ...inv.map(formaDeItem).filter((f): f is FormaItem => !!f),
  ]
  return GRUPOS_ATAQUE.flatMap((g) => todas.filter((f) => f.grupo === g.id))
}

const NOME_ELEMENTO: Record<ElementoRitual, string> = { conhecimento: 'Conhecimento', energia: 'Energia', morte: 'Morte', sangue: 'Sangue', medo: 'Medo' }

/** Formas de um ritual de reforço, com o bloqueio por círculo/afinidade como nos rituais de dano. */
function formasDeReforco(r: RitualFicha, maxCirc: number, por: Record<NomeForma, EfeitoMod & { efeito: string }>): Partial<Record<NomeForma, FormaMod>> {
  const out: Partial<Record<NomeForma, FormaMod>> = { normal: por.normal }
  for (const k of ['discente', 'verdadeiro'] as const) {
    const def = r[k]
    if (!def) continue
    const m = def.requisito && REQ_CIRCULO.exec(def.requisito)
    let bloqueio: string | undefined
    if (m && Number(m[1]) > maxCirc) bloqueio = `Requer ${m[1]}º círculo`
    else if (def.requisito && /afinidade/i.test(def.requisito)) bloqueio = `Requer ${def.requisito.replace(/^requer\s+/i, '')}`
    out[k] = { ...por[k], bloqueio }
  }
  return out
}

/**
 * Modificadores da ficha que alteram a rolagem desta forma (seção Customizar). Só entram as
 * habilidades, poderes e rituais que o personagem tem e que valem para esse tipo de ataque.
 */
export function modificadoresDe(c: Character, f: FormaAtaque): Modificador[] {
  const nex = c.nex ?? NEX_PADRAO
  const habs = habilidadesDaFicha(c)
  const tem = (nome: string) => temHabilidade(habs, nome)
  const out: Modificador[] = []

  if (f.tipo === 'ritual') {
    if (tem('Ritual Potente') && c.atributos.int)
      out.push({ id: 'ritual-potente', nome: 'Ritual Potente', fonte: 'Habilidade', efeito: `+${c.atributos.int} (INT) no ${f.cura ? 'efeito de cura' : 'dano'}`, pe: 0, pagoNo: 'dano', passivo: true, dano: c.atributos.int })
    return out
  }
  if (f.tipo !== 'arma') return out

  const corpo = f.tipoArma === 'corpo_a_corpo'
  const dado = /d\d+/.exec(f.dano)?.[0] ?? 'd6'

  // Passivos (sempre ativos).
  if (corpo && tem('Mão Pesada')) out.push({ id: 'mao-pesada', nome: 'Mão Pesada', fonte: 'Habilidade', efeito: '+2 no dano corpo a corpo', pe: 0, pagoNo: 'dano', passivo: true, dano: 2 })
  if (f.tipoArma === 'fogo') {
    const fogo = ['Para Bellum', 'Balística Avançada'].find(tem)
    if (fogo) out.push({ id: 'para-bellum', nome: fogo, fonte: 'Habilidade', efeito: '+2 no dano com armas de fogo', pe: 0, pagoNo: 'dano', passivo: true, dano: 2 })
  }
  if (corpo && tem('Técnica Letal')) out.push({ id: 'tecnica-letal', nome: 'Técnica Letal', fonte: 'Habilidade', efeito: '+2 na margem de ameaça corpo a corpo', pe: 0, pagoNo: 'ataque', passivo: true, margem: 2 })
  if (tem('Golpe de Sorte')) out.push({ id: 'golpe-de-sorte', nome: 'Golpe de Sorte', fonte: 'Poder', efeito: '+1 na margem de ameaça', pe: 0, pagoNo: 'ataque', passivo: true, margem: 1 })

  // Habilidades com custo (alternadores).
  if (tem('Ataque Especial')) {
    const passo = nex >= 85 ? 4 : nex >= 55 ? 3 : nex >= 25 ? 2 : 1
    out.push({ id: 'ataque-especial', nome: 'Ataque Especial', fonte: 'Habilidade', pe: passo + 1, pagoNo: 'ataque', especial: passo * 5, efeito: `+${passo * 5} no ataque ou no dano` })
  }
  if (tem('Ataque Furtivo') && (corpo || f.alcance === 'curto')) {
    const n = nex >= 99 ? 4 : nex >= 65 ? 3 : nex >= 40 ? 2 : 1
    out.push({ id: 'ataque-furtivo', nome: 'Ataque Furtivo', fonte: 'Habilidade', pe: 1, pagoNo: 'dano', dados: `${n}d6`, efeito: `+${n}d6 de dano · alvo desprevenido ou flanqueado` })
  }
  if (!corpo && tem('Disparo Letal'))
    out.push({ id: 'disparo-letal', nome: 'Disparo Letal', fonte: 'Habilidade', pe: 1, pagoNo: 'ataque', margem: 2, efeito: '+2 na margem de ameaça · depois de mirar' })
  if (!f.desarmado && tem('Golpe Demolidor'))
    out.push({ id: 'golpe-demolidor', nome: 'Golpe Demolidor', fonte: 'Habilidade', pe: 1, pagoNo: 'dano', dados: `2${dado}`, efeito: `+2${dado} de dano · ao quebrar ou atacar objeto` })

  // Rituais de reforço já conjurados na arma ou em você.
  const maxCirc = circuloMaximo(nex)
  const ritual = (id: string) => (c.rituais ?? []).find((r) => r.catalogoId === id)
  const amaldicoar = ritual('amaldicoar-arma')
  if (amaldicoar && !f.desarmado) {
    const el = NOME_ELEMENTO[amaldicoar.elemento]
    out.push({
      id: 'amaldicoar-arma', nome: 'Amaldiçoar Arma', fonte: 'Ritual', elemento: amaldicoar.elemento, pe: 0, pagoNo: 'dano', efeito: `+1d6 de ${el} · arma amaldiçoada`,
      formas: formasDeReforco(amaldicoar, maxCirc, {
        normal: { dados: '1d6', efeito: `+1d6 de ${el}` },
        discente: { dados: '2d6', efeito: `+2d6 de ${el}` },
        verdadeiro: { dados: '4d6', efeito: `+4d6 de ${el}` },
      }),
    })
  }
  const atroz = ritual('arma-atroz')
  if (atroz && corpo && !f.desarmado)
    out.push({
      id: 'arma-atroz', nome: 'Arma Atroz', fonte: 'Ritual', elemento: atroz.elemento, pe: 0, pagoNo: 'ataque', efeito: '+2 no ataque, +1 na margem',
      formas: formasDeReforco(atroz, maxCirc, {
        normal: { ataque: 2, margem: 1, efeito: '+2 no ataque, +1 na margem' },
        discente: { ataque: 5, margem: 1, efeito: '+5 no ataque, +1 na margem' },
        verdadeiro: { ataque: 5, margem: 2, mult: 2, efeito: '+5 no ataque, +2 na margem e no multiplicador' },
      }),
    })
  const odio = ritual('odio-incontrolavel')
  if (odio && corpo)
    out.push({
      id: 'odio-incontrolavel', nome: 'Ódio Incontrolável', fonte: 'Ritual', elemento: odio.elemento, pe: 0, pagoNo: 'ataque', efeito: '+2 no ataque e no dano',
      formas: formasDeReforco(odio, maxCirc, {
        normal: { ataque: 2, dano: 2, efeito: '+2 no ataque e no dano' },
        discente: { ataque: 2, dano: 2, efeito: '+2 no ataque e no dano' },
        verdadeiro: { ataque: 5, dano: 5, efeito: '+5 no ataque e no dano' },
      }),
    })
  return out
}

/** Custo base da forma (sem modificadores). */
export function custoBase(f: FormaAtaque, forma: NomeForma): number {
  if (f.tipo === 'ritual') return f.formas[forma]?.pe ?? f.formas.normal?.pe ?? 0
  if (f.tipo === 'habilidade') return f.custoPe
  return 0
}

/** Primeira forma disponível do ritual (Normal, senão Discente, senão Verdadeiro). */
export function formaInicial(f: FormaAtaque): NomeForma {
  if (f.tipo !== 'ritual') return 'normal'
  return (['normal', 'discente', 'verdadeiro'] as const).find((k) => f.formas[k] && !f.formas[k]!.bloqueio) ?? 'normal'
}

export { limitePE }
