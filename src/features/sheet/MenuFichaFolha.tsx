import { useState } from 'react'
import { PopupConfirma } from '@/components/PopupConfirma'
import { PopupCreditos } from '@/components/PopupCreditos'
import { downloadCharacterJson } from '@/lib/characterIO'
import { apagarFicha } from '@/store/fichasStore'
import type { Character } from '@/types/character'
import { Folha } from './Folha'

interface Props {
  character: Character
  onFechar: () => void
  /** Volta ao Menu principal sem apagar a ficha (MN-14). */
  onVoltarMenu: () => void
}

/**
 * Menu de três pontos do cabeçalho: "Opções". Apagar a ficha passa por dois passos: o aviso de que
 * não tem volta ("Eu entendi" / "Não entendi") e depois digitar exatamente o nome do personagem.
 */
export function MenuFichaFolha({ character, onFechar, onVoltarMenu }: Props) {
  const [passo, setPasso] = useState<'menu' | 'aviso' | 'nome' | 'creditos'>('menu')
  const [nome, setNome] = useState('')

  if (passo === 'creditos') return <PopupCreditos onFechar={() => setPasso('menu')} />

  if (passo === 'aviso')
    return (
      <PopupConfirma
        titulo="Apagar ficha"
        confirmar="Eu entendi"
        cancelar="Não entendi"
        onCancelar={() => setPasso('menu')}
        onConfirmar={() => setPasso('nome')}
      >
        Essa operação não pode ser revertida. A ficha de {character.nome}, com fotos e vídeos, será apagada deste aparelho.
        Se quiser guardar, exporte os dados em JSON antes.
      </PopupConfirma>
    )

  if (passo === 'nome')
    return (
      <PopupConfirma
        titulo="Confirmar exclusão"
        confirmar="Apagar ficha"
        bloqueado={nome !== character.nome}
        extra={
          <input
            className="op-campo op-confirma-nome"
            aria-label="Nome do personagem"
            placeholder={character.nome}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
        }
        onCancelar={() => {
          setNome('')
          setPasso('menu')
        }}
        // Apaga só esta ficha e as mídias dela (MN-04) e volta ao Menu principal.
        onConfirmar={() => void apagarFicha(character.id)}
      >
        Para apagar, digite exatamente o nome do personagem: <b>{character.nome}</b>
      </PopupConfirma>
    )

  return (
    <Folha rotulo="Opções" className="op-menu-ficha" onFechar={onFechar}>
      <div className="titulo">Opções</div>
      <button className="op-btn-sec" onClick={onVoltarMenu}>
        Menu principal
      </button>
      <button className="op-btn-sec" onClick={() => downloadCharacterJson(character)}>
        Exportar dados em JSON
      </button>
      <button className="op-btn-sec" onClick={() => setPasso('creditos')}>
        Créditos e agradecimentos
      </button>
      <button className="op-btn-sec perigo" onClick={() => setPasso('aviso')}>
        Apagar ficha
      </button>
    </Folha>
  )
}
