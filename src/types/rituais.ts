/** Elementos dos rituais (o Medo não entra nos rituais de elemento à escolha). */
export type ElementoRitual = 'conhecimento' | 'energia' | 'morte' | 'sangue' | 'medo'

export type Circulo = 1 | 2 | 3 | 4

/** Forma Discente ou Verdadeira: PE a mais, requisito e o que muda. */
export interface FormaRitual {
  peExtra: number
  requisito?: string
  efeito: string
}

/** Ritual na ficha (copiado do catálogo, RI-04, ou criado pelo jogador). */
export interface RitualFicha {
  id: string
  /** Origem no catálogo, se houver. */
  catalogoId?: string
  nome: string
  /** Nos rituais de elemento à escolha (Amaldiçoar Arma), o escolhido. */
  elemento: ElementoRitual
  /** Ritual cujo elemento é escolhido ao aprender: usa o sigilo daquele elemento. */
  elementoEscolhido?: boolean
  circulo: Circulo
  execucao: string
  alcance: string
  alvoArea: string
  duracao: string
  resistencia?: string
  efeito: string
  discente?: FormaRitual
  verdadeiro?: FormaRitual
  /** Trilha exigida (rituais de trilha, NEX 99%). */
  requerTrilha?: string
  pagina?: number
}

/** Ritual do catálogo: o molde, sem o id da ficha. */
export type RitualCatalogo = Omit<RitualFicha, 'id' | 'catalogoId'> & { catalogoId: string }
