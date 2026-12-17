import { create } from 'zustand'
import type { Character } from '@/types/character'

interface CharacterState {
  /**
   * A ficha aberta (`null` = nenhuma, o app está nos menus). As fichas guardadas e a gravação
   * de cada mudança ficam em `fichasStore` (várias fichas por aparelho, MN-01).
   */
  character: Character | null
  setCharacter: (character: Character | null) => void
  updateCharacter: (patch: Partial<Character>) => void
  clearCharacter: () => void
}

export const useCharacterStore = create<CharacterState>()((set) => ({
  character: null,
  setCharacter: (character) => set({ character }),
  updateCharacter: (patch) =>
    set((state) =>
      state.character ? { character: { ...state.character, ...patch, atualizadoEm: new Date().toISOString() } } : state,
    ),
  clearCharacter: () => set({ character: null }),
}))
