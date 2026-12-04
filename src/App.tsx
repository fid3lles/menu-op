import { useState } from 'react'
import { RotateDeviceOverlay } from '@/components/RotateDeviceOverlay'
import { OnboardingScreen } from '@/features/onboarding/OnboardingScreen'
import { WelcomeScreen } from '@/features/onboarding/WelcomeScreen'
import { SheetScreen } from '@/features/sheet/SheetScreen'
import { useCharacterStore } from '@/store/characterStore'

export default function App() {
  const character = useCharacterStore((s) => s.character)
  const [onboarding, setOnboarding] = useState(false)

  return (
    <div className="h-full">
      <RotateDeviceOverlay />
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
