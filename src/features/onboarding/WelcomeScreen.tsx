import { useRef, useState } from 'react'
import { CharacterImportError, parseCharacterJson } from '@/lib/characterIO'
import { enterFullscreenLandscape } from '@/lib/orientation'
import { useCharacterStore } from '@/store/characterStore'
// Ficha de exemplo (só para testes em desenvolvimento).
import fichaTeste from '../../../examples/arthur-cervero.json?raw'

interface Props {
  onStartOnboarding: () => void
}

export function WelcomeScreen({ onStartOnboarding }: Props) {
  const setCharacter = useCharacterStore((s) => s.setCharacter)
  const fileInput = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string | null>(null)

  async function handleFile(file: File | undefined) {
    if (!file) return
    setError(null)
    try {
      setCharacter(parseCharacterJson(await file.text()))
    } catch (e) {
      setError(e instanceof CharacterImportError ? e.message : 'Não foi possível importar a ficha.')
    } finally {
      if (fileInput.current) fileInput.current.value = ''
    }
  }

  return (
    <main className="flex h-full items-center justify-center gap-12 px-12">
      <section className="flex-1">
        <h1 className="text-4xl font-bold tracking-tight">Menu OP</h1>
        <p className="mt-2 text-neutral-400">Ficha de personagem para Ordem Paranormal RPG.</p>
      </section>

      <section className="flex w-72 flex-col gap-3">
        <button
          onClick={() => {
            void enterFullscreenLandscape()
            onStartOnboarding()
          }}
          className="rounded-lg bg-op-accent px-4 py-3 font-semibold active:scale-[0.98]"
        >
          Criar ficha
        </button>
        <button
          onClick={() => fileInput.current?.click()}
          className="rounded-lg border border-op-border bg-op-surface px-4 py-3 font-semibold active:scale-[0.98]"
        >
          Importar JSON
        </button>
        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        {import.meta.env.DEV && (
          <button
            onClick={() => setCharacter(parseCharacterJson(fichaTeste))}
            className="rounded-lg border border-dashed border-op-border px-4 py-3 text-sm text-neutral-400 active:scale-[0.98]"
          >
            Teste: carregar Arthur Cervero
          </button>
        )}
        {error && <p className="text-sm text-red-400">{error}</p>}
      </section>
    </main>
  )
}
