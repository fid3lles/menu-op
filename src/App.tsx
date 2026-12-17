import { useEffect, useState } from 'react'
import { RotateDeviceOverlay } from '@/components/RotateDeviceOverlay'
import { TelaRolagem } from '@/features/dice/TelaRolagem'
import { TelaMenus } from '@/features/menus/TelaMenus'
import { OnboardingScreen } from '@/features/onboarding/OnboardingScreen'
import { SheetScreen } from '@/features/sheet/SheetScreen'
import { useCharacterStore } from '@/store/characterStore'
import { fecharFicha, iniciarFichas, useFichas } from '@/store/fichasStore'
import { carregarOpcoes } from '@/store/opcoesStore'

export default function App() {
  const character = useCharacterStore((s) => s.character)
  const carregado = useFichas((s) => s.carregado)
  const [onboarding, setOnboarding] = useState(false)

  useEffect(() => {
    void carregarOpcoes()
    void iniciarFichas()
  }, [])

  // Uma ficha aberta (criada, importada ou de teste) encerra o onboarding.
  const [idVisto, setIdVisto] = useState(character?.id)
  if (character?.id !== idVisto) {
    setIdVisto(character?.id)
    if (character) setOnboarding(false)
  }

  // App nativo: o índice de fichas ainda está vindo do armazenamento (poucos ms).
  if (!carregado) return <div className="h-full" />

  return (
    <div className="h-full">
      <RotateDeviceOverlay />
      {/* Dice tray: aparece por cima de qualquer tela quando algo pede uma rolagem. */}
      <TelaRolagem />
      {character ? (
        // A ficha ocupa a tela inteira e cuida das próprias áreas seguras.
        <SheetScreen character={character} onVoltarMenu={fecharFicha} />
      ) : onboarding ? (
        <div className="safe-area h-full">
          <OnboardingScreen onCancel={() => setOnboarding(false)} />
        </div>
      ) : (
        // O app sempre abre no Menu principal (MN-10).
        <TelaMenus onComecarDoZero={() => setOnboarding(true)} />
      )}
    </div>
  )
}
