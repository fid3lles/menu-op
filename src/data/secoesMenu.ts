/** `ficha` = voltar para a tela principal (aparece no lugar da seção em que o jogador está). */
export type SecaoMenu = 'ficha' | 'inventario' | 'rituais' | 'habilidades' | 'combate'

/**
 * Opções do leque, de cima para a esquerda. `angulo` é a direção da "vareta" a partir do canto
 * inferior direito da tela (180° = esquerda, 270° = para cima).
 */
export const SECOES_MENU: { id: SecaoMenu; nome: string; angulo: number }[] = [
  { id: 'inventario', nome: 'Inventário', angulo: 256 },
  { id: 'rituais', nome: 'Rituais', angulo: 234 },
  { id: 'habilidades', nome: 'Habilidades', angulo: 212 },
  { id: 'combate', nome: 'Combate', angulo: 190 },
]
