import { create } from 'zustand'
import { gravarJson, lerJson } from '@/lib/armazenamento'

/** Preferências do aparelho (Opções → Dados e animação), separadas das fichas (`menu-op:opcoes`). */
export interface Opcoes {
  /** Som dos dados no tray. */
  som: boolean
  /** Vibra quando os dados param (só no app nativo). */
  vibracao: boolean
  /** Os dados já aparecem parados com o resultado. */
  pularAnimacao: boolean
  /** Segue o aparelho (`auto`) ou força ligado/desligado. */
  reduzirMovimento: 'auto' | 'sim' | 'nao'
}

const CHAVE = 'menu-op:opcoes'
const PADRAO: Opcoes = { som: true, vibracao: true, pularAnimacao: false, reduzirMovimento: 'auto' }

export const useOpcoes = create<Opcoes>()(() => PADRAO)

export async function carregarOpcoes() {
  const salvas = await lerJson<Partial<Opcoes>>(CHAVE)
  if (salvas && typeof salvas === 'object') useOpcoes.setState({ ...PADRAO, ...salvas })
  aplicarMovimento()
}

export function mudarOpcao<K extends keyof Opcoes>(chave: K, valor: Opcoes[K]) {
  useOpcoes.setState({ [chave]: valor } as Pick<Opcoes, K>)
  void gravarJson(CHAVE, useOpcoes.getState())
  if (chave === 'reduzirMovimento') aplicarMovimento()
}

/** "Reduzir movimento" valendo agora: a escolha do jogador ou a do aparelho. */
export function reduzirMovimento() {
  const r = useOpcoes.getState().reduzirMovimento
  if (r === 'sim') return true
  if (r === 'nao') return false
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/** Marca o <html> para o CSS seguir a escolha forçada (o `prefers-reduced-motion` só vê o aparelho). */
function aplicarMovimento() {
  if (typeof document === 'undefined') return
  const r = useOpcoes.getState().reduzirMovimento
  document.documentElement.dataset.movimento = r
}
