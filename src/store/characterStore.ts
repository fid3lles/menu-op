import { useSyncExternalStore } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { armazenamentoFicha } from '@/lib/armazenamento'
import type { Character } from '@/types/character'

interface CharacterState {
  /** Uma ficha por aparelho, por enquanto. `null` = ainda não criada/importada. */
  character: Character | null
  setCharacter: (character: Character) => void
  updateCharacter: (patch: Partial<Character>) => void
  clearCharacter: () => void
}

export const useCharacterStore = create<CharacterState>()(
  persist(
    (set) => ({
      character: null,
      setCharacter: (character) => set({ character }),
      updateCharacter: (patch) =>
        set((state) =>
          state.character
            ? { character: { ...state.character, ...patch, atualizadoEm: new Date().toISOString() } }
            : state,
        ),
      clearCharacter: () => set({ character: null }),
    }),
    {
      name: 'menu-op:character',
      version: 1,
      // localStorage no navegador; @capacitor/preferences no app nativo, com migração (MB-09).
      storage: createJSONStorage(armazenamentoFicha),
    },
  ),
)

/**
 * true quando a ficha já foi lida do armazenamento. No navegador é imediato; no app nativo a
 * leitura é assíncrona, e a tela espera por ela para não piscar a tela de boas-vindas.
 */
export function useFichaCarregada() {
  return useSyncExternalStore(
    (avisar) => useCharacterStore.persist.onFinishHydration(avisar),
    () => useCharacterStore.persist.hasHydrated(),
  )
}
