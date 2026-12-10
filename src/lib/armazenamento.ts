import { Preferences } from '@capacitor/preferences'
import type { StateStorage } from 'zustand/middleware'
import { ehNativo } from './plataforma'

/**
 * Onde a ficha fica salva (MB-09).
 * - No app nativo: `@capacitor/preferences` (UserDefaults no iOS, SharedPreferences no Android),
 *   que o sistema não apaga como faz com o armazenamento da WebView.
 * - No navegador: o próprio localStorage, com a mesma chave de sempre.
 *
 * Migração: na primeira leitura no app nativo, se o Preferences ainda não tem a chave mas o
 * localStorage da WebView tem, copia para o Preferences e só então apaga o antigo.
 */
const nativo: StateStorage = {
  async getItem(chave) {
    const { value } = await Preferences.get({ key: chave })
    if (value != null) return value
    let antigo: string | null = null
    try {
      antigo = localStorage.getItem(chave)
    } catch {
      return null
    }
    if (antigo == null) return null
    await Preferences.set({ key: chave, value: antigo })
    try {
      localStorage.removeItem(chave)
    } catch {
      // Sem acesso ao localStorage: a cópia no Preferences já vale.
    }
    return antigo
  },
  setItem: (chave, valor) => Preferences.set({ key: chave, value: valor }),
  removeItem: (chave) => Preferences.remove({ key: chave }),
}

export const armazenamentoFicha = (): StateStorage => (ehNativo ? nativo : localStorage)
