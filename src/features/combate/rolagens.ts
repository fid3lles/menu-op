/**
 * Rolagens da tela de Combate (TELA-COMBATE, seção 6): ataque com arma, dano e crítico, conjurar
 * ritual (Custo do Paranormal), dano de habilidade/item e cura. Tudo abre o dice tray 3D; os botões
 * de continuação ("Rolar dano", "Rolar crítico"…) aparecem no painel do resultado.
 *
 * O PE dos modificadores e das formas é descontado no momento em que a rolagem em que eles entram
 * acontece (5.3); a SAN do Custo do Paranormal, quando o teste é resolvido.
 */
import { PERICIAS, nomeDoGrau, type PericiaId } from '@/data/pericias'
import { dtRitual, limitePE } from '@/data/rituais'
import { pedidoDeDano, useRolagem, type PedidoRolagem, type ResumoRolagem } from '@/features/dice/rolagem'
import { explicarEscolha, planejarTeste, resolverTeste, sinal, type ParametrosTeste } from '@/lib/dice'
import type { ParametrosDano } from '@/lib/dano'
import { useCharacterStore } from '@/store/characterStore'
import { NEX_PADRAO, periciaDe, recursoDe, type Character, type RecursoKey } from '@/types/character'
import { custoBase, type EfeitoMod, type FormaArma, type FormaAtaque, type FormaItem, type FormaRitual, type Modificador, type NomeForma } from './formas'

/** Opções escolhidas nos detalhes antes de rolar (5.2 e 5.3). */
export interface OpcoesAtaque {
  forma: NomeForma
  rajada: boolean
  duasMaos: boolean
  letal: boolean
  /** Modificadores do Customizar ligados (por id). */
  mods: Record<string, boolean>
  /** Forma escolhida de cada ritual de reforço (por id). */
  modForma: Record<string, NomeForma>
  /** Onde entra o bônus do Ataque Especial. */
  especialNo: 'ataque' | 'dano'
}

export const OPCOES_PADRAO: OpcoesAtaque = { forma: 'normal', rajada: false, duasMaos: false, letal: false, mods: {}, modForma: {}, especialNo: 'ataque' }

/** Depois de cada rolagem os alternadores voltam a desligado (5.3); a forma dos rituais fica lembrada. */
export const desligarAlternadores = (op: OpcoesAtaque): OpcoesAtaque => ({ ...op, mods: {} })

/** Forma usada de um ritual de reforço: a escolhida, ou a melhor que o personagem alcança. */
export function formaDoMod(m: Modificador, op: OpcoesAtaque): NomeForma {
  if (!m.formas) return 'normal'
  const escolhida = op.modForma[m.id]
  if (escolhida && m.formas[escolhida] && !m.formas[escolhida]!.bloqueio) return escolhida
  return 'normal'
}

export const modAtivo = (m: Modificador, op: OpcoesAtaque) => !!m.passivo || !!op.mods[m.id]

/** Efeito do modificador com a forma escolhida (rituais de reforço). */
export function efeitoDoMod(m: Modificador, op: OpcoesAtaque): EfeitoMod {
  return m.formas ? (m.formas[formaDoMod(m, op)] ?? m) : m
}

/** Soma de tudo que os modificadores ativos acrescentam à rolagem. */
export function somaMods(mods: Modificador[], op: OpcoesAtaque) {
  const out = { ataque: 0, margem: 0, mult: 0, dano: [] as { valor: number; rotulo: string }[], dados: [] as string[] }
  for (const m of mods) {
    if (!modAtivo(m, op)) continue
    const e = efeitoDoMod(m, op)
    out.ataque += e.ataque ?? 0
    out.margem += e.margem ?? 0
    out.mult += e.mult ?? 0
    if (e.dano) out.dano.push({ valor: e.dano, rotulo: m.nome })
    if (e.dados) out.dados.push(e.dados)
    if (m.especial) {
      if (op.especialNo === 'ataque') out.ataque += m.especial
      else out.dano.push({ valor: m.especial, rotulo: m.nome })
    }
  }
  return out
}

/** Margem e multiplicador de crítico da arma com os modificadores ativos. */
export function criticoDe(f: FormaArma, mods: Modificador[], op: OpcoesAtaque) {
  const s = somaMods(mods, op)
  return { margem: Math.max(2, f.margem - s.margem), mult: f.mult + s.mult }
}

const SIGLA: Record<string, string> = { agi: 'AGI', for: 'FOR', int: 'INT', pre: 'PRE', vig: 'VIG' }

/* ---------- Ficha ---------- */

const ficha = () => useCharacterStore.getState().character!

function ajustar(key: RecursoKey, delta: number, deltaMax = 0) {
  const c = ficha()
  const r = recursoDe(c, key)
  const max = Math.max(0, r.max + deltaMax)
  useCharacterStore.getState().updateCharacter({
    recursos: { ...c.recursos, [key]: { max, atual: Math.min(max, Math.max(0, r.atual + delta)) } },
  })
}

export const gastarPE = (n: number) => n > 0 && ajustar('pe', -n)


/* ---------- Cálculos ---------- */


export interface Teste {
  pericia: PericiaId
  nomePericia: string
  sigla: string
  params: ParametrosTeste
  avisos: string[]
}

/** Teste de ataque (CB-01): Luta no corpo a corpo, Pontaria à distância; ágil usa Agilidade. */
export function testeDeAtaque(c: Character, f: FormaArma, op: OpcoesAtaque, mods: Modificador[]): Teste {
  const pericia: PericiaId = f.tipoArma === 'corpo_a_corpo' ? 'luta' : 'pontaria'
  const def = PERICIAS.find((p) => p.id === pericia)!
  const atributo = f.agil ? 'agi' : def.atributo
  const { grau, bonus } = periciaDe(c, pericia)
  const avisos: string[] = []
  let bonusDados = 0
  let bonusFixo = bonus + f.bonusAtaque
  if (!f.proficiente) {
    bonusDados -= 2
    avisos.push('−2d20 sem proficiência')
  }
  if (f.automatica && op.rajada) {
    bonusDados -= 1
    avisos.push('−1d20 rajada')
  }
  if (f.desarmado && op.letal && !f.letalPadrao) {
    bonusFixo -= 5
    avisos.push('−5 dano letal desarmado')
  }
  bonusFixo += somaMods(mods, op).ataque
  return { pericia, nomePericia: def.nome, sigla: SIGLA[atributo], params: { atributo: c.atributos[atributo], bonusDados, bonusFixo, grau }, avisos }
}

/** Texto curto do teste, ex.: "2d20 + 5" ou "3d20 (pior) + 5". */
export function contaDoTeste(t: Teste) {
  const plano = planejarTeste(t.params)
  const fixo = (t.params.grau ?? 0) + (t.params.bonusFixo ?? 0)
  return `${plano.n}d20${plano.pegarPior ? ' (pior)' : ''}${fixo ? ` ${sinal(fixo)}` : ''}`
}

/** Atributo somado ao dano da arma (CB-03). */
export function atributoDoDano(f: FormaArma): 'for' | 'agi' | null {
  if (f.agil) return 'agi'
  if (f.tipoArma === 'corpo_a_corpo' || f.arremessavel) return 'for'
  return null
}

const somarUmDado = (dano: string) => dano.replace(/^(\d+)d(\d+)/, (_, q, l) => `${Number(q) + 1}d${l}`)

/** Parâmetros do dano de qualquer forma, com as opções e modificadores ativos. */
export function parametrosDeDano(c: Character, f: FormaAtaque, op: OpcoesAtaque, mods: Modificador[], critico = false): ParametrosDano {
  const soma = somaMods(mods, op)
  const bonus: { valor: number; rotulo: string }[] = []
  const extras = soma.dados.length ? soma.dados.join('+') : undefined
  if (f.tipo === 'arma') {
    let dano = op.duasMaos && f.danoSecundario ? f.danoSecundario : f.dano
    if (f.automatica && op.rajada) dano = somarUmDado(dano)
    const atr = atributoDoDano(f)
    return {
      dano,
      critico,
      multiplicador: criticoDe(f, mods, op).mult,
      dadosExtras: extras,
      bonusAtributo: atr ? c.atributos[atr] : undefined,
      nomeAtributo: atr ? SIGLA[atr] : undefined,
      bonus: [...bonus, ...soma.dano],
    }
  }
  const { dados, fixo } = separarFixo(f.tipo === 'ritual' ? (f.formas[op.forma] ?? f.formas.normal!).dano : f.dano)
  if (fixo) bonus.push({ valor: fixo, rotulo: f.tipo === 'ritual' ? 'ritual' : 'fixo' })
  return { dano: dados, dadosExtras: extras, bonus: [...bonus, ...soma.dano] }
}

/** "2d8+2" → dados "2d8" e fixo 2 (o fixo ganha rótulo próprio na soma detalhada). */
function separarFixo(dano: string) {
  const m = /^(.*?d\d+)\s*([+-]\s*\d+)$/.exec(dano.trim())
  return m ? { dados: m[1], fixo: Number(m[2].replace(/\s+/g, '')) } : { dados: dano, fixo: 0 }
}

/** Expressão curta do dano para a ficha técnica, ex.: "2d6 + 1 FOR". */
export function textoDoDano(p: ParametrosDano) {
  let t = p.dano
  if (p.dadosExtras) t += ` + ${p.dadosExtras}`
  if (p.bonusAtributo) t += ` ${sinal(p.bonusAtributo)} ${p.nomeAtributo}`
  for (const b of p.bonus ?? []) if (b.valor) t += ` ${sinal(b.valor)}`
  return t
}

/** Custo em PE dos modificadores ligados que entram nesta rolagem. */
export function custoModificadores(op: OpcoesAtaque, mods: Modificador[], rolagem: 'ataque' | 'dano' | 'tudo') {
  return mods.reduce((s, m) => {
    if (m.passivo || !op.mods[m.id] || !m.pe) return s
    const pagoNo = m.especial ? op.especialNo : m.pagoNo
    return rolagem === 'tudo' || rolagem === pagoNo ? s + m.pe : s
  }, 0)
}

/** DT de resistência contra a forma (ritual: 10 + limite + PRE; item "DT Agi": 10 + limite + AGI). */
export function dtDe(c: Character, f: FormaAtaque): number | null {
  const nex = c.nex ?? NEX_PADRAO
  if (f.tipo === 'ritual') return f.ritual.resistencia ? dtRitual(nex, c.atributos.pre) : null
  if (f.tipo === 'outro' && f.atributoDt) return 10 + limitePE(nex) + c.atributos[f.atributoDt]
  return null
}

export function resistenciaDe(f: FormaAtaque): string | undefined {
  if (f.tipo === 'ritual') return f.ritual.resistencia
  if (f.tipo === 'outro') return f.resistencia
  return undefined
}

/* ---------- Pedidos ao dice tray ---------- */

const rolar = (p: PedidoRolagem) => useRolagem.getState().rolar(p)
const fechar = () => useRolagem.getState().fechar()

/** Ataque com arma (6.1): teste de Luta/Pontaria; continuação Rolar dano / Rolar crítico. */
export function rolarAtaque(f: FormaArma, op: OpcoesAtaque, mods: Modificador[]) {
  const c = ficha()
  const t = testeDeAtaque(c, f, op, mods)
  gastarPE(custoModificadores(op, mods, 'ataque'))
  const plano = planejarTeste(t.params)
  const opDano = op
  const { margem } = criticoDe(f, mods, op)
  rolar({
    titulo: `Ataque · ${f.nome}`,
    tema: 'teste',
    dados: Array.from({ length: plano.n }, () => 20 as const),
    resolver: (valores) => {
      const r = resolverTeste(plano, valores)
      const ameaca = r.escolhido >= margem
      const nomeGrau = nomeDoGrau(t.params.grau ?? 0)
      let soma = `${r.dados.length}d20 [${r.dados.join(', ')}] → ${r.pegarPior ? 'pior ' : ''}${r.escolhido}`
      if (r.grau) soma += ` ${sinal(r.grau)} (${nomeGrau})`
      if (r.bonusFixo) soma += ` ${sinal(r.bonusFixo)} (bônus)`
      soma += ` = ${r.total}`
      return {
        total: r.total,
        dados: r.dados.map((valor, i) => ({ valor, lados: 20, estado: i === r.indice ? 'mantido' : 'descartado' })),
        soma,
        motivo: explicarEscolha(r),
        selo: r.natural20 ? '20 natural · sucesso' : ameaca ? 'Ameaça de crítico' : undefined,
        critico: r.natural20 || ameaca,
        rotuloTotal: `${t.nomePericia} · ${t.sigla}`,
        avisos: t.avisos,
        notas: ['O mestre diz se acertou (Defesa do alvo).'],
      }
    },
    acoes: (r) => [
      { rotulo: 'Dano', rolagem: true, onClick: () => rolarDano(f, opDano, mods, false) },
      { rotulo: 'Crítico', rolagem: true, principal: true, realce: !!r.critico, onClick: () => rolarDano(f, opDano, mods, true) },
    ],
  })
}

/** Dano, crítico ou cura de qualquer forma (6.1 passo 4, 6.3, 6.4). */
export function rolarDano(f: FormaAtaque, op: OpcoesAtaque, mods: Modificador[], critico = false, jaPago = false) {
  const c = ficha()
  if (!jaPago) gastarPE((f.tipo === 'habilidade' ? f.custoPe : 0) + custoModificadores(op, mods, 'dano'))
  const params = parametrosDeDano(c, f, op, mods, critico)
  const cura = (f.tipo === 'ritual' || f.tipo === 'habilidade') && f.cura
  const base = pedidoDeDano(`${cura ? 'Cura' : critico ? 'Crítico' : 'Dano'} · ${f.nome}`, params)
  const dt = dtDe(c, f)
  const resist = resistenciaDe(f)
  const tipo =
    f.tipo === 'arma' ? f.tipoDano : f.tipo === 'ritual' ? (f.formas[op.forma] ?? f.formas.normal)?.tipo : f.tipoDano
  const item = f.tipo === 'outro' && f.consumivel ? (f as FormaItem).item : null
  const emSi = cura && curaEmSiPermitida(f)
  rolar({
    ...base,
    tema: cura ? 'teste' : 'dano',
    estilo: cura ? 'cura' : 'dano',
    resolver: (valores) => {
      const r = base.resolver(valores)
      const notas: string[] = []
      if (resist && dt) notas.push(`Alvo: ${resist} · DT ${dt}.`)
      else if (resist) notas.push(`Alvo: ${resist}.`)
      if (critico) notas.push('No crítico, só os dados da arma multiplicam.')
      if (cura && !emSi) notas.push('Esta cura não pode ser usada em você.')
      const pergunta = emSi ? 'A cura é em você?' : item ? `Remover ${item.nome} do inventário?` : undefined
      return {
        pergunta,
        ...r,
        selo: critico ? `Crítico ×${params.multiplicador ?? 2}` : r.selo,
        rotuloTotal: cura ? 'PV recuperados' : tipo,
        notas,
      }
    },
    acoes: emSi
      ? (resumo) => [
          { rotulo: 'Não', onClick: fechar },
          {
            rotulo: `Sim · +${resumo.total} PV`,
            principal: true,
            onClick: () => {
              ajustar('pv', resumo.total)
              fechar()
            },
          },
        ]
      : item
      ? () => [
          { rotulo: 'Não', onClick: fechar },
          {
            rotulo: 'Sim, remover',
            principal: true,
            onClick: () => {
              const atual = ficha()
              useCharacterStore.getState().updateCharacter({ inventario: (atual.inventario ?? []).filter((i) => i.id !== item.id) })
              fechar()
            },
          },
        ]
      : () => [{ rotulo: 'Fechar', onClick: fechar }],
  })
}

/**
 * A cura pode ser em si mesmo? Não, quando o alvo é só outra pessoa (ex.: "1 aliado", "outro ser")
 * e o texto não menciona você. Ritual: pelo campo Alvo; habilidade: pelo efeito.
 */
export function curaEmSiPermitida(f: FormaAtaque): boolean {
  const texto = normalizarTexto(f.tipo === 'ritual' ? `${f.ritual.alvoArea} ${f.ritual.alcance}` : f.tipo === 'habilidade' ? f.habilidade.efeito : '')
  if (/\b(voce|si mesmo|pessoal)\b/.test(texto)) return true
  return !/\b(outro ser|outra pessoa|outro personagem|aliado|aliados)\b/.test(texto)
}

const normalizarTexto = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** SAN permanente perdida por rituais de Medo: 1, discente 2, verdadeiro 3 (RI-03). */
const SAN_PERMANENTE_MEDO: Record<NomeForma, number> = { normal: 1, discente: 2, verdadeiro: 3 }

/** Conjurar ritual (6.2): desconta o PE e rola o Custo do Paranormal; continuação Rolar dano/cura. */
export function conjurar(f: FormaRitual, op: OpcoesAtaque, mods: Modificador[]) {
  const c = ficha()
  const custo = custoBase(f, op.forma)
  gastarPE(custo)
  const continuar = () => rolarDano(f, op, mods, false, true)

  if (f.elemento === 'medo') {
    // Rituais de Medo: sem teste; sempre perdem SAN igual ao custo e SAN permanente.
    const perm = SAN_PERMANENTE_MEDO[op.forma]
    ajustar('san', -custo, -perm)
    continuar()
    return
  }

  const dt = 20 + custo
  const { grau, bonus } = periciaDe(c, 'ocultismo')
  const plano = planejarTeste({ atributo: c.atributos.int, grau, bonusFixo: bonus })
  rolar({
    titulo: `Custo do Paranormal · ${f.nome}`,
    tema: 'teste',
    dados: Array.from({ length: plano.n }, () => 20 as const),
    resolver: (valores): ResumoRolagem => {
      const r = resolverTeste(plano, valores)
      const falhou = r.total < dt
      const porMuito = dt - r.total >= 5
      let soma = `${r.dados.length}d20 [${r.dados.join(', ')}] → ${r.pegarPior ? 'pior ' : ''}${r.escolhido}`
      if (r.grau) soma += ` ${sinal(r.grau)} (${nomeDoGrau(r.grau)})`
      if (r.bonusFixo) soma += ` ${sinal(r.bonusFixo)} (bônus)`
      soma += ` = ${r.total}`
      return {
        total: r.total,
        dados: r.dados.map((valor, i) => ({ valor, lados: 20, estado: i === r.indice ? 'mantido' : 'descartado' })),
        soma,
        motivo: explicarEscolha(r),
        rotuloTotal: `Ocultismo · DT ${dt}`,
        selo: falhou ? `Falhou · −${custo} SAN${porMuito ? ' e 1 SAN permanente' : ''}` : 'Passou · sem perda de SAN',
        seloFalha: falhou,
        seloOk: !falhou,
      }
    },
    aoResolver: (r) => {
      if (r.total >= dt) return
      ajustar('san', -custo, dt - r.total >= 5 ? -1 : 0)
    },
    acoes: () => [{ rotulo: f.cura ? 'Cura' : 'Dano', rolagem: true, principal: true, onClick: continuar }],
  })
}
