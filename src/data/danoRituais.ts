/**
 * Dano e cura estruturados dos rituais do livro (TELA-COMBATE, seção 8), lidos do texto do efeito
 * de cada forma. Só entram rituais que causam dano ou recuperam PV de forma direta; rituais de
 * controle ou buff ficam fora da tela de Combate.
 *
 * `dano` aceita somas de dados ("5d8+5d8"). Uma forma ausente aqui não causa dano (ex.: a forma
 * verdadeira de Descarnar vira um bônus nos ataques) e aparece bloqueada no Combate.
 */

export interface DanoForma {
  dano: string
  /** Tipo do dano ("Morte", "Eletricidade"…); vazio na cura. */
  tipo?: string
  /** Observação curta mostrada no Combate (área, efeito extra). */
  nota?: string
}

export interface DanoRitual {
  cura?: boolean
  normal?: DanoForma
  discente?: DanoForma
  verdadeiro?: DanoForma
}

export const DANO_RITUAIS: Record<string, DanoRitual> = {
  cicatrizacao: {
    cura: true,
    normal: { dano: '3d8+3', nota: 'O alvo envelhece 1 ano.' },
    discente: { dano: '5d8+5' },
    verdadeiro: { dano: '7d8+7', nota: 'Alcance curto; seres escolhidos.' },
  },
  decadencia: {
    normal: { dano: '2d8+2', tipo: 'Morte' },
    discente: { dano: '3d8+3', tipo: 'Morte', nota: 'Sem resistência; pode transferir para uma arma.' },
    verdadeiro: { dano: '8d8+8', tipo: 'Morte', nota: 'Explosão de 6 m de raio.' },
  },
  eletrocussao: {
    normal: { dano: '3d6', tipo: 'Eletricidade', nota: 'Vulnerável por 1 rodada.' },
    discente: { dano: '6d6', tipo: 'Energia', nota: 'Linha de 30 m.' },
    verdadeiro: { dano: '8d6', tipo: 'Energia', nota: 'Um relâmpago por alvo.' },
  },
  'chamas-do-caos': {
    normal: { dano: '1d6', tipo: 'Fogo', nota: 'Chamejar: soma ao dano de uma arma corpo a corpo.' },
    discente: { dano: '4d6', tipo: 'Energia', nota: 'Labareda em alcance curto, 1x por rodada.' },
    verdadeiro: { dano: '8d6', tipo: 'Energia', nota: 'Labareda em alcance curto, 1x por rodada.' },
  },
  descarnar: {
    normal: { dano: '6d8', tipo: 'Corte e Sangue', nota: 'Hemorragia: 2d8 de Sangue por turno.' },
    discente: { dano: '10d8', tipo: 'Corte e Sangue', nota: 'Hemorragia: 4d8 de Sangue por turno.' },
  },
  hemofagia: {
    normal: { dano: '6d6', tipo: 'Sangue', nota: 'Você recupera PV iguais à metade do dano.' },
    discente: { dano: '6d6', tipo: 'Sangue', nota: 'Soma ao dano de um ataque corpo a corpo.' },
    verdadeiro: { dano: '4d6', tipo: 'Sangue', nota: 'Um toque por rodada, recuperando metade.' },
  },
  'miasma-entropico': {
    normal: { dano: '4d8', tipo: 'Químico', nota: 'Enjoado por 1 rodada.' },
    discente: { dano: '6d8', tipo: 'Morte' },
    verdadeiro: { dano: '6d8', tipo: 'Morte', nota: 'Dura 3 rodadas.' },
  },
  paradoxo: {
    normal: { dano: '6d6', tipo: 'Morte' },
    discente: { dano: '4d6', tipo: 'Morte', nota: 'Esfera móvel que dura a cena.' },
    verdadeiro: { dano: '13d6', tipo: 'Morte' },
  },
  'invadir-mente': {
    normal: { dano: '6d6', tipo: 'Conhecimento', nota: 'Rajada Mental; atordoado 1 rodada.' },
    discente: { dano: '10d6', tipo: 'Conhecimento' },
    verdadeiro: { dano: '10d6', tipo: 'Conhecimento', nota: 'Seres escolhidos.' },
  },
  perturbacao: {
    discente: { dano: '3d8', tipo: 'Conhecimento', nota: 'Comando "Sofra"; abalado por 1 rodada.' },
  },
  'ferver-sangue': {
    normal: { dano: '4d8', tipo: 'Sangue', nota: 'Repete no início de cada turno do alvo.' },
    verdadeiro: { dano: '4d8', tipo: 'Sangue', nota: 'Seres escolhidos.' },
  },
  'flagelo-de-sangue': {
    normal: { dano: '10d6', tipo: 'Sangue', nota: 'A cada rodada em que desobedecer.' },
    discente: { dano: '10d6', tipo: 'Sangue' },
    verdadeiro: { dano: '10d6', tipo: 'Sangue' },
  },
  inexistir: {
    normal: { dano: '10d12+10', tipo: 'Conhecimento', nota: 'Se passar: 2d12.' },
    discente: { dano: '15d12+15', tipo: 'Conhecimento', nota: 'Se passar: 3d12.' },
    verdadeiro: { dano: '20d12+20', tipo: 'Conhecimento', nota: 'Se passar: 4d12.' },
  },
  'lamina-do-medo': {
    normal: { dano: '10d8', tipo: 'Medo', nota: 'Se passar; ignora resistências.' },
  },
  'conhecendo-o-medo': {
    normal: { dano: '10d6', tipo: 'Mental', nota: 'Se passar na resistência.' },
  },
  'poeira-da-podridao': {
    normal: { dano: '4d8', tipo: 'Morte' },
    verdadeiro: { dano: '4d8+16', tipo: 'Morte' },
  },
  'presenca-do-medo': {
    normal: { dano: '5d8+5d8', tipo: 'Mental e Medo' },
  },
  purgatorio: {
    normal: { dano: '6d6', tipo: 'Sangue', nota: 'Quem tenta sair da poça.' },
  },
  'tentaculos-de-lodo': {
    normal: { dano: '4d6', tipo: 'Impacto e Morte' },
    verdadeiro: { dano: '6d6', tipo: 'Impacto e Morte', nota: 'Raio de 9 m.' },
  },
  'vomitar-pestes': {
    normal: { dano: '5d12', tipo: 'Sangue' },
    discente: { dano: '5d12', tipo: 'Sangue' },
    verdadeiro: { dano: '5d12', tipo: 'Sangue' },
  },
}

/**
 * Rituais personalizados (sem catálogo): tenta ler o dano do texto, ex. "2d8+2 de dano de Morte"
 * ou "recupera 3d8+3 PV". Sem dados no texto, o ritual fica fora do Combate.
 */
export function danoDoTexto(texto: string | undefined): { dano: string; tipo?: string; cura: boolean } | null {
  if (!texto) return null
  const cura = /(?:recupera|cura)\s+(\d+d\d+(?:\s*\+\s*\d+)?)\s*(?:PV|pontos de vida)/i.exec(texto)
  if (cura) return { dano: cura[1].replace(/\s+/g, ''), cura: true }
  const dano = /(\d+d\d+(?:\s*\+\s*\d+)?)\s+(?:pontos\s+)?de\s+(?:dano(?:\s+de\s+([A-Za-zÀ-ú]+))?|([A-Za-zÀ-ú]+))/i.exec(texto)
  if (!dano) return null
  const tipo = dano[2] ?? dano[3]
  return { dano: dano[1].replace(/\s+/g, ''), tipo: tipo ? tipo[0].toUpperCase() + tipo.slice(1) : undefined, cura: false }
}
