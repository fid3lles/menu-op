import { useState } from 'react'
import { downloadCharacterJson } from '@/lib/characterIO'
import { apagarTodasMidias } from '@/lib/midiaStorage'
import { useCharacterStore } from '@/store/characterStore'
import type { Character } from '@/types/character'
import { Folha } from './Folha'

interface Props {
  character: Character
  onFechar: () => void
}

/** Ações da ficha: exportar JSON e apagar (com confirmação). */
export function MenuFichaFolha({ character, onFechar }: Props) {
  const clearCharacter = useCharacterStore((s) => s.clearCharacter)
  const [confirmando, setConfirmando] = useState(false)

  return (
    <Folha rotulo="Menu da ficha" className="op-menu-ficha" onFechar={onFechar}>
      <div className="titulo">{character.nome}</div>
      {confirmando ? (
        <>
          <p className="aviso">Apagar a ficha deste aparelho? Não tem volta. Exporte antes se quiser guardar.</p>
          <button
            className="op-btn"
            onClick={() => {
              void apagarTodasMidias()
              clearCharacter()
            }}
          >
            Apagar ficha
          </button>
          <button className="op-btn-sec" onClick={() => setConfirmando(false)}>
            Cancelar
          </button>
        </>
      ) : (
        <>
          <button className="op-btn-sec" onClick={() => downloadCharacterJson(character)}>
            Exportar JSON
          </button>
          <button className="op-btn-sec perigo" onClick={() => setConfirmando(true)}>
            Apagar ficha…
          </button>
        </>
      )}
    </Folha>
  )
}
