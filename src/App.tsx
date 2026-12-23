import { lazy, Suspense, useEffect, useState } from 'react'
import { RotateDeviceOverlay } from '@/components/RotateDeviceOverlay'
import { TelaCarregando } from '@/features/carregando/TelaCarregando'
import { TelaRolagem } from '@/features/dice/TelaRolagem'
import { TelaMenus } from '@/features/menus/TelaMenus'
import { SheetScreen } from '@/features/sheet/SheetScreen'
import { useCharacterStore } from '@/store/characterStore'
import { fecharFicha, iniciarFichas, useFichas } from '@/store/fichasStore'
import { carregarOpcoes } from '@/store/opcoesStore'

// O onboarding (catálogos de criação) é um pacote à parte, baixado ao tocar em "Começar do zero".
const TelaOnboarding = lazy(() => import('@/features/onboarding/TelaOnboarding').then((m) => ({ default: m.TelaOnboarding })))

export default function App() {
  const character = useCharacterStore((s) => s.character)
  const carregado = useFichas((s) => s.carregado)
  const [onboarding, setOnboarding] = useState(false)
  /** Ficha que está passando pela tela de carregamento (dice tray e retrato). */
  const [carregando, setCarregando] = useState<string | null>(null)

  useEffect(() => {
    void carregarOpcoes()
    void iniciarFichas()
  }, [])

  // Uma ficha aberta (criada, importada ou de teste) encerra o onboarding.
  const [idVisto, setIdVisto] = useState(character?.id)
  if (character?.id !== idVisto) {
    setIdVisto(character?.id)
    if (character) setOnboarding(false)
    setCarregando(character?.id ?? null)
  }

  // App nativo: o índice de fichas ainda está vindo do armazenamento (poucos ms).
  if (!carregado) return <div className="h-full" />

  return (
    <div className="h-full">
      <RotateDeviceOverlay />
      {/* Dice tray: aparece por cima de qualquer tela quando algo pede uma rolagem. */}
      <TelaRolagem />
      {/* Transição menu → ficha: a ficha já monta por baixo enquanto os dados e o retrato carregam. */}
      {character && carregando === character.id && (
        <TelaCarregando key={character.id} character={character} onPronto={() => setCarregando(null)} />
      )}
      {character ? (
        // A ficha ocupa a tela inteira e cuida das próprias áreas seguras.
        <SheetScreen character={character} onVoltarMenu={fecharFicha} />
      ) : onboarding ? (
        // Criar ficha → Começar do zero: cuida das próprias áreas seguras, como os menus.
        <Suspense fallback={<div className="h-full" />}>
          <TelaOnboarding onSair={() => setOnboarding(false)} />
        </Suspense>
      ) : (
        // O app sempre abre no Menu principal (MN-10).
        <TelaMenus onComecarDoZero={() => setOnboarding(true)} />
      )}
    </div>
  )
}
