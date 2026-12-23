import type { PericiaId } from './pericias'

/**
 * Dados da criação de ficha (TELA-ONBOARDING) que não estão em catalogoHabilidades: as 2 perícias
 * de cada origem com a faixa da Tabela 1.1 (2d20), as perícias e proficiências de cada classe e a
 * classe Mundano da regra opcional de NEX 0% (pp. 171–172). Livro v1.3, Cap. 1.
 */

export interface OrigemCriacao {
  /** As 2 perícias treinadas (vazio no Amnésico: o mestre escolhe). */
  pericias: PericiaId[]
  /** Faixa de 2d20 na Tabela 1.1. */
  faixa: [number, number]
  /** Especialidade de Profissão que a origem já define (Chef: cozinheiro). */
  profissao?: string
}

export const ORIGENS_CRIACAO: Record<string, OrigemCriacao> = {
  academico: { pericias: ['ciencias', 'investigacao'], faixa: [2, 8] },
  agente_de_saude: { pericias: ['intuicao', 'medicina'], faixa: [9, 10] },
  amnesico: { pericias: [], faixa: [11, 11] },
  artista: { pericias: ['artes', 'enganacao'], faixa: [12, 13] },
  atleta: { pericias: ['acrobacia', 'atletismo'], faixa: [14, 15] },
  chef: { pericias: ['fortitude', 'profissao'], faixa: [16, 16], profissao: 'cozinheiro' },
  criminoso: { pericias: ['crime', 'furtividade'], faixa: [17, 17] },
  cultista_arrependido: { pericias: ['ocultismo', 'religiao'], faixa: [18, 18] },
  desgarrado: { pericias: ['fortitude', 'sobrevivencia'], faixa: [19, 19] },
  engenheiro: { pericias: ['profissao', 'tecnologia'], faixa: [20, 20] },
  executivo: { pericias: ['diplomacia', 'profissao'], faixa: [21, 21] },
  investigador: { pericias: ['investigacao', 'percepcao'], faixa: [22, 23] },
  lutador: { pericias: ['luta', 'reflexos'], faixa: [24, 24] },
  magnata: { pericias: ['diplomacia', 'pilotagem'], faixa: [25, 25] },
  mercenario: { pericias: ['iniciativa', 'intimidacao'], faixa: [26, 26] },
  militar: { pericias: ['pontaria', 'tatica'], faixa: [27, 27] },
  operario: { pericias: ['fortitude', 'profissao'], faixa: [28, 28] },
  policial: { pericias: ['percepcao', 'pontaria'], faixa: [29, 30] },
  religioso: { pericias: ['religiao', 'vontade'], faixa: [31, 31] },
  servidor_publico: { pericias: ['intuicao', 'vontade'], faixa: [32, 32] },
  teorico_da_conspiracao: { pericias: ['investigacao', 'ocultismo'], faixa: [33, 33] },
  ti: { pericias: ['investigacao', 'tecnologia'], faixa: [34, 34] },
  trabalhador_rural: { pericias: ['adestramento', 'sobrevivencia'], faixa: [35, 35] },
  trambiqueiro: { pericias: ['crime', 'enganacao'], faixa: [36, 36] },
  universitario: { pericias: ['atualidades', 'investigacao'], faixa: [37, 38] },
  vitima: { pericias: ['reflexos', 'vontade'], faixa: [39, 40] },
}

export type ClasseCriacaoId = 'combatente' | 'especialista' | 'ocultista' | 'mundano'

export interface ClasseCriacao {
  id: ClasseCriacaoId
  nome: string
  /** PV, PE e SAN no primeiro nível (VIG e PRE somados à parte), para os cards. */
  pv: number
  pe: number
  san: number
  /** Perícias livres: base + Intelecto. */
  livres: number
  /** Perícias sempre treinadas (Ocultista). */
  fixas: PericiaId[]
  /** Pares em que escolhe uma (Combatente: Luta ou Pontaria, Fortitude ou Reflexos). */
  pares: [PericiaId, PericiaId][]
  proficiencias: string[]
  /** Perícias que sobem de grau em NEX 35% e 70%: base + Intelecto. */
  graus: number
}

export const CLASSES_CRIACAO: Record<ClasseCriacaoId, ClasseCriacao> = {
  combatente: {
    id: 'combatente', nome: 'Combatente', pv: 20, pe: 2, san: 12, livres: 1, fixas: [],
    pares: [['luta', 'pontaria'], ['fortitude', 'reflexos']],
    proficiencias: ['Armas simples', 'Armas táticas', 'Proteções leves'], graus: 2,
  },
  especialista: {
    id: 'especialista', nome: 'Especialista', pv: 16, pe: 3, san: 16, livres: 7, fixas: [], pares: [],
    proficiencias: ['Armas simples', 'Proteções leves'], graus: 5,
  },
  ocultista: {
    id: 'ocultista', nome: 'Ocultista', pv: 12, pe: 4, san: 20, livres: 3, fixas: ['ocultismo', 'vontade'], pares: [],
    proficiencias: ['Armas simples'], graus: 3,
  },
  mundano: {
    id: 'mundano', nome: 'Mundano', pv: 8, pe: 1, san: 8, livres: 1, fixas: [], pares: [],
    proficiencias: ['Armas simples'], graus: 0,
  },
}

/** Habilidade da classe Mundano (NEX 0%). */
export const EMPENHO = { nome: 'Empenho', efeito: 'Gaste 1 PE para receber +2 num teste de perícia.', custoPe: 1, pagina: 172 }
