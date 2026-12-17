import { Preferences } from '@capacitor/preferences'
import type { StateStorage } from 'zustand/middleware'
import { ehNativo } from './plataforma'

/**
 * Onde as fichas ficam salvas (MB-09).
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

/* ---------- Chaves soltas (várias fichas, MN-01 / D-03) ----------
   O índice, cada ficha, a última usada e as opções ficam em chaves próprias. A interface é
   assíncrona porque o Preferences do app nativo é; no navegador é o localStorage por baixo. */

const loja = () => armazenamentoFicha()

export async function lerChave(chave: string): Promise<string | null> {
  try {
    return (await loja().getItem(chave)) ?? null
  } catch {
    return null
  }
}

export async function gravarChave(chave: string, valor: string) {
  try {
    await loja().setItem(chave, valor)
  } catch {
    // Sem espaço ou sem acesso: o app segue com o que está na memória.
  }
}

export async function apagarChave(chave: string) {
  try {
    await loja().removeItem(chave)
  } catch {
    // nada salvo
  }
}

export async function lerJson<T>(chave: string): Promise<T | null> {
  const t = await lerChave(chave)
  if (t == null) return null
  try {
    return JSON.parse(t) as T
  } catch {
    return null
  }
}

export const gravarJson = (chave: string, valor: unknown) => gravarChave(chave, JSON.stringify(valor))
