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
    <div className="safe-area h-full">
      <RotateDeviceOverlay />
      {character ? (
        <SheetScreen character={character} />
      ) : onboarding ? (
        <OnboardingScreen onCancel={() => setOnboarding(false)} />
      ) : (
        <WelcomeScreen onStartOnboarding={() => setOnboarding(true)} />
      )}
    </div>
  )
}
