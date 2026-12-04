import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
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
      // localStorage no navegador. Ao migrar para Capacitor, trocar por um storage
      // baseado em @capacitor/preferences ou filesystem (mais resistente a limpeza do SO).
      storage: createJSONStorage(() => localStorage),
    },
  ),
)
