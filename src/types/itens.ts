/**
 * Modelo de itens do Inventário (TELA-INVENTARIO.md, seção 7).
 * `grupo` segue os grupos do catálogo do livro (um pouco mais detalhado que o `tipoItem` do rascunho),
 * porque cada grupo tem seu ícone e seu filtro.
 */

export type GrupoItem =
  | 'arma'
  | 'protecao'
  | 'municao'
  | 'acessorio'
  | 'explosivo'
  | 'operacional'
  | 'paranormal'
  | 'amaldicoado'

export type TipoArma = 'corpo_a_corpo' | 'disparo' | 'fogo'
export type Proficiencia = 'simples' | 'tatica' | 'pesada'
export type Empunhadura = 'leve' | 'uma_mao' | 'duas_maos'
export type Alcance = 'curto' | 'medio' | 'longo' | 'extremo'
export type Elemento = 'Sangue' | 'Morte' | 'Conhecimento' | 'Energia' | 'Medo'
export type HabilidadeArma = 'agil' | 'arremessavel' | 'automatica'

export interface Melhoria {
  /** Id da modificação do livro (ex.: `perigosa`), quando houver: os efeitos numéricos vêm dela. */
  id?: string
  nome: string
  efeito: string
}

export interface DadosArma {
  tipo: TipoArma
  proficiencia: Proficiencia
  empunhadura: Empunhadura
  danoSecundario?: string
  /** 20, 19, 18… (ameaça de margem a 20). */
  criticoMargem: number
  /** 2, 3, 4… */
  criticoMult: number
  alcance?: Alcance
  municao?: string
  habilidades?: string[]
}

export interface ItemInventario {
  id: string
  /** Origem no catálogo do livro, se houver (o item é uma cópia editável — IN-01). */
  catalogoId?: string
  grupo: GrupoItem
  nome: string
  descricao?: string
  /** Categoria base (0–IV), sem melhorias. */
  categoria: number
  /** Sobrescrita do jogador. */
  categoriaManual?: number
  /** Espaços base, sem melhorias. */
  espacos: number
  /** Chave da foto no IndexedDB; ausente = ícone padrão do tipo. */
  imagemId?: string
  melhorias: Melhoria[]
  /** Armas e itens que causam dano. */
  dano?: string
  tipoDano?: string
  /** Itens amaldiçoados. */
  elemento?: Elemento
  arma?: DadosArma
}

export type ItemCatalogo = Omit<ItemInventario, 'id' | 'melhorias' | 'catalogoId'> & { catalogoId: string }
