import type {
  Alcance,
  Elemento,
  Empunhadura,
  GrupoItem,
  ItemInventario,
  Proficiencia,
  TipoArma,
} from '@/types/itens'

export const ROMANO = ['0', 'I', 'II', 'III', 'IV'] as const

/** Grupos na ordem do catálogo (rótulo plural dos chips e singular para o "Tipo de item"). */
export const GRUPOS: { id: GrupoItem; plural: string; singular: string }[] = [
  { id: 'arma', plural: 'Armas', singular: 'Arma' },
  { id: 'protecao', plural: 'Proteções', singular: 'Proteção' },
  { id: 'municao', plural: 'Munições', singular: 'Munição' },
  { id: 'acessorio', plural: 'Acessórios', singular: 'Acessório' },
  { id: 'explosivo', plural: 'Explosivos', singular: 'Explosivo' },
  { id: 'operacional', plural: 'Operacionais', singular: 'Operacional' },
  { id: 'paranormal', plural: 'Paranormais', singular: 'Paranormal' },
  { id: 'amaldicoado', plural: 'Amaldiçoados', singular: 'Amaldiçoado' },
]

export const TIPOS_ARMA: Record<TipoArma, string> = { corpo_a_corpo: 'Corpo a corpo', disparo: 'Disparo', fogo: 'Fogo' }
export const PROFICIENCIAS: Record<Proficiencia, string> = { simples: 'Simples', tatica: 'Tática', pesada: 'Pesada' }
export const EMPUNHADURAS: Record<Empunhadura, string> = { leve: 'Leve', uma_mao: 'Uma mão', duas_maos: 'Duas mãos' }
export const ALCANCES: Record<Alcance, string> = {
  curto: 'Curto (9 m)',
  medio: 'Médio (18 m)',
  longo: 'Longo (36 m)',
  extremo: 'Extremo (90 m)',
}
export const HABILIDADES_ARMA: Record<string, string> = { agil: 'Ágil', arremessavel: 'Arremessável', automatica: 'Automática' }
export const TIPOS_DANO = ['Corte', 'Impacto', 'Perfuração', 'Balístico', 'Fogo', 'Eletricidade', 'Químico']

/** Cor (variável CSS) de cada elemento — só onde há elemento. */
export const ELEMENTOS: Record<Elemento, string> = {
  Sangue: '--sangue-texto',
  Morte: '--morte',
  Conhecimento: '--conhecimento',
  Energia: '--energia-texto',
  Medo: '--medo',
}

/* ── Modificações do livro (efeitos numéricos aplicados nos Detalhes — IN-06) ── */

interface EfeitoMod {
  espacos?: number
  margem?: number
  dadosDano?: number
  dano?: number
  alcancePassos?: number
}

export interface Modificacao {
  id: string
  nome: string
  efeito: string
  /** A que grupos/tipos de arma se aplica (só para sugerir na edição). */
  aplica: (GrupoItem | TipoArma)[]
  mod?: EfeitoMod
}

export const MODIFICACOES: Modificacao[] = [
  { id: 'certeira', nome: 'Certeira', efeito: '+2 em testes de ataque.', aplica: ['corpo_a_corpo', 'disparo'] },
  { id: 'cruel', nome: 'Cruel', efeito: '+2 em rolagens de dano.', aplica: ['corpo_a_corpo', 'disparo'], mod: { dano: 2 } },
  { id: 'discreta', nome: 'Discreta', efeito: '+5 em Crime para ocultar (pode testar sem treino) e –1 espaço.', aplica: ['corpo_a_corpo', 'disparo', 'fogo', 'protecao'], mod: { espacos: -1 } },
  { id: 'perigosa', nome: 'Perigosa', efeito: '+2 na margem de ameaça.', aplica: ['corpo_a_corpo', 'disparo'], mod: { margem: 2 } },
  { id: 'tatica', nome: 'Tática', efeito: 'Saca como ação livre.', aplica: ['corpo_a_corpo', 'disparo', 'fogo'] },
  { id: 'alongada', nome: 'Alongada', efeito: '+2 em testes de ataque.', aplica: ['fogo'] },
  { id: 'calibre_grosso', nome: 'Calibre Grosso', efeito: '+1 dado de dano do mesmo tipo; exige munição de calibre grosso.', aplica: ['fogo'], mod: { dadosDano: 1 } },
  { id: 'compensador', nome: 'Compensador', efeito: 'Anula a penalidade de ataque por rajada (exige arma automática).', aplica: ['fogo'] },
  { id: 'ferrolho_automatico', nome: 'Ferrolho Automático', efeito: 'A arma se torna automática.', aplica: ['fogo'] },
  { id: 'mira_laser', nome: 'Mira Laser', efeito: '+2 na margem de ameaça.', aplica: ['fogo'], mod: { margem: 2 } },
  { id: 'mira_telescopica', nome: 'Mira Telescópica', efeito: 'Alcance sobe uma categoria; Ataque Furtivo funciona em qualquer alcance.', aplica: ['fogo'], mod: { alcancePassos: 1 } },
  { id: 'silenciador', nome: 'Silenciador', efeito: 'Reduz em 2d20 a penalidade de Furtividade para se esconder no turno em que atacou.', aplica: ['fogo'] },
  { id: 'visao_de_calor', nome: 'Visão de Calor', efeito: 'Ignora camuflagem do alvo.', aplica: ['fogo'] },
  { id: 'dum_dum', nome: 'Dum Dum', efeito: '+1 no multiplicador de crítico (balas curtas ou longas).', aplica: ['municao'] },
  { id: 'explosiva', nome: 'Explosiva', efeito: '+2d6 de dano (balas curtas ou longas).', aplica: ['municao'] },
  { id: 'antibombas', nome: 'Antibombas', efeito: '+5 em testes de resistência contra efeitos de área (proteção pesada).', aplica: ['protecao'] },
  { id: 'blindada', nome: 'Blindada', efeito: 'Resistência a dano passa a 5; +1 espaço (proteção pesada).', aplica: ['protecao'], mod: { espacos: 1 } },
  { id: 'reforcada', nome: 'Reforçada', efeito: '+2 Defesa; +1 espaço. Não combina com discreta.', aplica: ['protecao'], mod: { espacos: 1 } },
  { id: 'aprimorado', nome: 'Aprimorado', efeito: 'Um bônus em perícia do acessório sobe para +5.', aplica: ['acessorio'] },
  { id: 'discreto', nome: 'Discreto', efeito: '+5 em Crime para ocultar (pode sem treino) e –1 espaço.', aplica: ['acessorio'], mod: { espacos: -1 } },
  { id: 'funcao_adicional', nome: 'Função adicional', efeito: '+2 em uma perícia adicional (mestre aprova).', aplica: ['acessorio'] },
  { id: 'instrumental', nome: 'Instrumental', efeito: 'Funciona como um kit de perícia específico.', aplica: ['acessorio'] },
]

/** Normaliza para pesquisa: sem acentos e em minúsculas ("lanca" acha "Lança"). */
export function normalizar(s: string | undefined) {
  return (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

function modificacaoDe(m: { id?: string; nome: string }) {
  return MODIFICACOES.find((x) => x.id === m.id) ?? MODIFICACOES.find((x) => normalizar(x.nome) === normalizar(m.nome))
}

/** Melhorias iguais não acumulam (IN-05): conta cada nome/modificação uma vez. */
function melhoriasDistintas(item: Pick<ItemInventario, 'melhorias'>) {
  const vistos = new Set<string>()
  return item.melhorias.filter((m) => {
    const chave = modificacaoDe(m)?.id ?? normalizar(m.nome)
    if (!chave || vistos.has(chave)) return false
    vistos.add(chave)
    return true
  })
}

/** Categoria exibida = base + 1 por melhoria (até IV), ou a sobrescrita do jogador. */
export function categoriaDe(item: Pick<ItemInventario, 'categoria' | 'categoriaManual' | 'melhorias'>) {
  return Math.min(4, Math.max(0, item.categoriaManual ?? item.categoria + melhoriasDistintas(item).length))
}

const PASSOS_ALCANCE: Alcance[] = ['curto', 'medio', 'longo', 'extremo']

function somarDados(dano: string, n: number) {
  const m = /^(\d+)d(\d+)(.*)$/i.exec(dano.trim())
  return m ? `${Number(m[1]) + n}d${m[2]}${m[3]}` : dano
}

function somarFixo(dano: string, n: number) {
  const m = /^(.*?)([+-]\d+)$/.exec(dano.trim())
  const base = m ? m[1] : dano.trim()
  const total = (m ? Number(m[2]) : 0) + n
  return total ? `${base}${total > 0 ? '+' : ''}${total}` : base
}

export interface ValoresItem {
  categoria: number
  espacos: number
  dano?: string
  danoSecundario?: string
  criticoMargem?: number
  criticoMult?: number
  alcance?: Alcance
}

/** Valores do item com as melhorias do livro já aplicadas (IN-06). */
export function valoresDe(item: ItemInventario): ValoresItem {
  let espacos = item.espacos
  let dano = item.dano
  let danoSecundario = item.arma?.danoSecundario
  let margem = item.arma?.criticoMargem
  let alcance = item.arma?.alcance
  for (const m of melhoriasDistintas(item)) {
    const ef = modificacaoDe(m)?.mod
    if (!ef) continue
    if (ef.espacos) espacos += ef.espacos
    if (ef.dadosDano) {
      dano = dano && somarDados(dano, ef.dadosDano)
      danoSecundario = danoSecundario && somarDados(danoSecundario, ef.dadosDano)
    }
    if (ef.dano) {
      dano = dano && somarFixo(dano, ef.dano)
      danoSecundario = danoSecundario && somarFixo(danoSecundario, ef.dano)
    }
    if (ef.margem && margem !== undefined) margem = Math.max(2, margem - ef.margem)
    if (ef.alcancePassos && alcance) {
      alcance = PASSOS_ALCANCE[Math.min(PASSOS_ALCANCE.length - 1, PASSOS_ALCANCE.indexOf(alcance) + ef.alcancePassos)]
    }
  }
  return {
    categoria: categoriaDe(item),
    espacos: Math.max(0, espacos),
    dano,
    danoSecundario,
    criticoMargem: margem,
    criticoMult: item.arma?.criticoMult,
    alcance,
  }
}

/** Capacidade de carga (IN-02): 5 × Força; Força 0 = 2. */
export function capacidadeCarga(forca: number) {
  return forca > 0 ? 5 * forca : 2
}

export function espacosUsados(itens: ItemInventario[]) {
  return itens.reduce((s, i) => s + valoresDe(i).espacos, 0)
}

export const margemTexto = (m: number) => (m >= 20 ? '20' : `${m}–20`)

/** Prefixo do catalogoId com que os itens personalizados do jogador aparecem no catálogo. */
export const PREFIXO_PERSONALIZADO = 'pers:'
