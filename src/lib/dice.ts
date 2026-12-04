/**
 * Rolador de testes — regras do livro v1.3 e decisões DR-03..DR-05 do PLANEJAMENTO.
 * Teste = N d20 (atributo ± dados de bônus/penalidade), fica com o maior (ou o pior nos casos
 * de atributo 0 / penalidade que zeraria os dados), soma grau de treinamento e bônus fixos.
 */

export interface ParametrosTeste {
  atributo: number
  /** Soma dos +O e –O (ex.: –2). */
  bonusDados?: number
  bonusFixo?: number
  /** 0, 5, 10 ou 15. */
  grau?: number
}

export type MotivoEscolha = 'maior' | 'atributo-zero' | 'penalidade'

export interface ResultadoTeste {
  dados: number[]
  /** Índice do dado escolhido em `dados`. */
  indice: number
  escolhido: number
  pegarPior: boolean
  motivo: MotivoEscolha
  grau: number
  bonusFixo: number
  total: number
  /** 20 natural no dado escolhido = sucesso automático (p. 76). */
  natural20: boolean
}

export function rolarTeste(
  { atributo, bonusDados = 0, bonusFixo = 0, grau = 0 }: ParametrosTeste,
  rng: () => number = Math.random,
): ResultadoTeste {
  let n: number
  let pegarPior = false
  let motivo: MotivoEscolha = 'maior'

  if (atributo <= 0) {
    if (bonusDados > 0) {
      n = bonusDados // DR-04
    } else {
      n = 2 + Math.abs(bonusDados) // atributo 0 (e DR-05)
      pegarPior = true
      motivo = 'atributo-zero'
    }
  } else {
    n = atributo + bonusDados
    if (n < 1) {
      n = atributo + Math.abs(bonusDados) // DR-03
      pegarPior = true
      motivo = 'penalidade'
    }
  }

  const dados = Array.from({ length: n }, () => 1 + Math.floor(rng() * 20))
  const escolhido = pegarPior ? Math.min(...dados) : Math.max(...dados)
  const indice = dados.indexOf(escolhido)

  return {
    dados,
    indice,
    escolhido,
    pegarPior,
    motivo,
    grau,
    bonusFixo,
    total: escolhido + grau + bonusFixo,
    natural20: escolhido === 20,
  }
}

const sinal = (v: number) => (v < 0 ? `− ${Math.abs(v)}` : `+ ${v}`)

/** Soma detalhada, ex.: `2d20 [14, 7] → 14 + 5 (Treinado) = 19`. */
export function somaDetalhada(r: ResultadoTeste, nomeGrau?: string) {
  let s = `${r.dados.length}d20 [${r.dados.join(', ')}] → ${r.pegarPior ? 'pior ' : ''}${r.escolhido}`
  const partes: string[] = []
  if (r.grau) partes.push(`${sinal(r.grau)} (${nomeGrau ?? 'treino'})`)
  if (r.bonusFixo) partes.push(`${sinal(r.bonusFixo)} (bônus)`)
  if (partes.length) s += ` ${partes.join(' ')} = ${r.total}`
  return s
}

export function explicarEscolha(r: ResultadoTeste) {
  if (r.dados.length === 1) return null
  switch (r.motivo) {
    case 'atributo-zero':
      return 'Atributo 0: fica com o pior dado.'
    case 'penalidade':
      return 'Penalidade maior que o atributo: fica com o pior dado.'
    default:
      return 'Fica com o maior dado.'
  }
}
