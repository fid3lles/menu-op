import { useState } from 'react'
import { RotateDeviceOverlay } from '@/components/RotateDeviceOverlay'
import { TelaRolagem } from '@/features/dice/TelaRolagem'
import { OnboardingScreen } from '@/features/onboarding/OnboardingScreen'
import { WelcomeScreen } from '@/features/onboarding/WelcomeScreen'
import { SheetScreen } from '@/features/sheet/SheetScreen'
import { useCharacterStore, useFichaCarregada } from '@/store/characterStore'

export default function App() {
  const character = useCharacterStore((s) => s.character)
  const [onboarding, setOnboarding] = useState(false)
  const carregada = useFichaCarregada()

  // App nativo: a ficha ainda está vindo do armazenamento (leitura assíncrona, poucos ms).
  if (!carregada) return <div className="h-full" />

  return (
    <div className="h-full">
      <RotateDeviceOverlay />
      {/* Dice tray: aparece por cima de qualquer tela quando algo pede uma rolagem. */}
      <TelaRolagem />
      {character ? (
        // A ficha ocupa a tela inteira e cuida das próprias áreas seguras.
        <SheetScreen character={character} />
      ) : (
        <div className="safe-area h-full">
          {onboarding ? (
            <OnboardingScreen onCancel={() => setOnboarding(false)} />
          ) : (
            <WelcomeScreen onStartOnboarding={() => setOnboarding(true)} />
          )}
        </div>
      )}
    </div>
  )
}
