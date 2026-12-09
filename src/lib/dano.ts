/**
 * Motor de rolagem de dano — livro v1.3, Cap. 3 (pp. 54–61).
 * - Crítico multiplica **só os dados da arma** (p. 55): "2d6, x3" no crítico = 6d6. Bônus fixos e
 *   dados extras (ex.: de habilidades) não são multiplicados.
 * - O atributo somado ao dano (Força em corpo a corpo/arremesso, Agilidade em armas ágeis…) é
 *   decidido por quem chama e entra como `bonusAtributo`.
 * Como no teste, é feito em duas etapas para os valores virem da física do dice tray.
 */
import { sinal } from './dice'

/** Lados que o app sabe rolar. d3 é jogado como d6 (metade, arredondada para cima). */
export type Lados = 3 | 4 | 6 | 8 | 10 | 12 | 20
const LADOS_VALIDOS: Lados[] = [3, 4, 6, 8, 10, 12, 20]

export interface GrupoDados {
  qtd: number
  lados: Lados
  /** De onde vieram os dados (para a soma detalhada). */
  origem: 'arma' | 'extra'
}

export interface ParametrosDano {
  /** Dano da arma, ex.: "2d6", "1d8+2". */
  dano: string
  critico?: boolean
  /** Multiplicador de crítico da arma (x2, x3, x4). Padrão 2. */
  multiplicador?: number
  /** Dados extras que não multiplicam no crítico, ex.: "1d6". */
  dadosExtras?: string
  bonusAtributo?: number
  /** Ex.: "FOR". */
  nomeAtributo?: string
  /** Bônus fixos com rótulo, ex.: [{ valor: 2, rotulo: 'Cruel' }]. */
  bonus?: { valor: number; rotulo: string }[]
}

export interface PlanoDano {
  grupos: GrupoDados[]
  fixos: { valor: number; rotulo: string }[]
  critico: boolean
  multiplicador: number
}

export interface ResultadoDano {
  plano: PlanoDano
  /** Valores na mesma ordem de `lista(plano)`. */
  valores: number[]
  porGrupo: number[][]
  total: number
}

export class ExpressaoDanoInvalida extends Error {}

/** Lê "2d6+1d4+2" (ou "2d6 + 2"). Retorna os grupos de dados e o total fixo. */
export function lerExpressao(expr: string): { grupos: { qtd: number; lados: Lados }[]; fixo: number } {
  const limpa = expr.replace(/\s+/g, '').toLowerCase().replace(/−|–/g, '-')
  if (!limpa) return { grupos: [], fixo: 0 }
  const termos = limpa.match(/[+-]?[^+-]+/g)
  if (!termos || termos.join('') !== limpa) throw new ExpressaoDanoInvalida(`Dano inválido: "${expr}"`)
  const grupos: { qtd: number; lados: Lados }[] = []
  let fixo = 0
  for (const termo of termos) {
    const m = termo.match(/^([+-]?)(\d*)d(\d+)$/)
    if (m) {
      if (m[1] === '-') throw new ExpressaoDanoInvalida(`Dados negativos não são suportados: "${expr}"`)
      const qtd = m[2] ? Number(m[2]) : 1
      const lados = Number(m[3]) as Lados
      if (!LADOS_VALIDOS.includes(lados)) throw new ExpressaoDanoInvalida(`Dado d${lados} não suportado.`)
      if (qtd > 0) grupos.push({ qtd, lados })
    } else if (/^[+-]?\d+$/.test(termo)) {
      fixo += Number(termo)
    } else {
      throw new ExpressaoDanoInvalida(`Dano inválido: "${expr}"`)
    }
  }
  return { grupos, fixo }
}

export function planejarDano({
  dano,
  critico = false,
  multiplicador = 2,
  dadosExtras,
  bonusAtributo,
  nomeAtributo,
  bonus = [],
}: ParametrosDano): PlanoDano {
  const arma = lerExpressao(dano)
  const mult = critico ? Math.max(1, Math.floor(multiplicador)) : 1
  const grupos: GrupoDados[] = arma.grupos.map((g) => ({ qtd: g.qtd * mult, lados: g.lados, origem: 'arma' }))
  const fixos: { valor: number; rotulo: string }[] = []
  if (arma.fixo) fixos.push({ valor: arma.fixo, rotulo: 'arma' })

  if (dadosExtras) {
    const extra = lerExpressao(dadosExtras)
    grupos.push(...extra.grupos.map((g) => ({ ...g, origem: 'extra' as const })))
    if (extra.fixo) fixos.push({ valor: extra.fixo, rotulo: 'extra' })
  }
  if (bonusAtributo) fixos.push({ valor: bonusAtributo, rotulo: nomeAtributo ?? 'atributo' })
  for (const b of bonus) if (b.valor) fixos.push(b)

  return { grupos, fixos, critico, multiplicador: mult }
}

/** Lista plana de dados a jogar, na ordem dos grupos. */
export function listaDeDados(plano: PlanoDano): Lados[] {
  return plano.grupos.flatMap((g) => Array.from({ length: g.qtd }, () => g.lados))
}

export function resolverDano(plano: PlanoDano, valores: number[]): ResultadoDano {
  const esperado = listaDeDados(plano)
  if (valores.length !== esperado.length) throw new Error(`Esperava ${esperado.length} dados, recebeu ${valores.length}.`)
  const porGrupo: number[][] = []
  let i = 0
  for (const g of plano.grupos) {
    porGrupo.push(valores.slice(i, i + g.qtd))
    i += g.qtd
  }
  const total = valores.reduce((s, v) => s + v, 0) + plano.fixos.reduce((s, f) => s + f.valor, 0)
  return { plano, valores, porGrupo, total: Math.max(0, total) }
}

export function rolarDano(params: ParametrosDano, rng: () => number = Math.random): ResultadoDano {
  const plano = planejarDano(params)
  return resolverDano(
    plano,
    listaDeDados(plano).map((l) => 1 + Math.floor(rng() * l)),
  )
}

/** Ex.: `6d6 [3, 5, 1, 6, 2, 4] (crítico x3) + 3 (FOR) + 2 (Cruel) = 26`. */
export function somaDetalhadaDano(r: ResultadoDano) {
  // Subtotal por grupo só ajuda quando há mais de uma parcela.
  const subtotais = r.plano.grupos.length > 1 || r.plano.fixos.length > 0
  const partes = r.plano.grupos.map((g, i) => {
    const soma = r.porGrupo[i].reduce((s, v) => s + v, 0)
    const nota = g.origem === 'arma' && r.plano.critico ? ` (crítico x${r.plano.multiplicador})` : g.origem === 'extra' ? ' (extra)' : ''
    return `${g.qtd}d${g.lados} [${r.porGrupo[i].join(', ')}]${subtotais ? ` = ${soma}` : ''}${nota}`
  })
  let s = partes.join(' + ')
  for (const f of r.plano.fixos) s += ` ${sinal(f.valor)} (${f.rotulo})`
  return `${s} = ${r.total}`
}
