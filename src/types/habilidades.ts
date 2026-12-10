import type { ElementoRitual } from './rituais'

export type FonteHabilidade = 'origem' | 'classe' | 'trilha' | 'paranormal' | 'outra'

/** Linha da tabela "Evolui com o NEX" (ex.: Ataque Especial 3 PE · +10 no NEX 25%). */
export interface EscalaHabilidade {
  nex: number
  texto: string
  /** Custo em PE a partir deste NEX, quando a habilidade tem custo que escala. */
  pe?: number
}

/** Habilidade na ficha: automática (origem, classe, trilha) ou escolhida (poderes, homebrew). */
export interface HabilidadeFicha {
  id: string
  /** Origem no catálogo de poderes, se houver. */
  catalogoId?: string
  nome: string
  fonte: FonteHabilidade
  /** Detalhe da fonte: nome da origem, classe ou trilha; "Transcender" nos paranormais. */
  subtitulo?: string
  elemento?: ElementoRitual
  /** NEX em que foi ganha (0 = criação). */
  nexGanho?: number
  custoPe?: number
  preRequisitos?: string
  efeito: string
  afinidade?: string
  escala?: EscalaHabilidade[]
  pagina?: number
  /** Entra e sai sozinha pelo NEX, classe, origem e trilha. */
  auto?: boolean
}

/** Poder do catálogo (poderes de classe e paranormais), sem o id da ficha. */
export type PoderCatalogo = Omit<HabilidadeFicha, 'id' | 'catalogoId' | 'auto' | 'nexGanho'> & { catalogoId: string }
