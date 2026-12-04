import { downloadCharacterJson } from '@/lib/characterIO'
import { useCharacterStore } from '@/store/characterStore'
import type { Character } from '@/types/character'

interface Props {
  character: Character
}

/** Placeholder da ficha: será dividida em painéis (atributos, perícias, status, rolador...). */
export function SheetScreen({ character }: Props) {
  const clearCharacter = useCharacterStore((s) => s.clearCharacter)

  return (
    <main className="flex h-full flex-col gap-4 p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{character.nome}</h1>
        <div className="flex gap-2">
          <button
            onClick={() => downloadCharacterJson(character)}
            className="rounded-lg border border-op-border bg-op-surface px-3 py-2 text-sm"
          >
            Exportar JSON
          </button>
          <button
            onClick={() => {
              if (confirm('Apagar a ficha deste aparelho?')) clearCharacter()
            }}
            className="rounded-lg border border-red-900 px-3 py-2 text-sm text-red-400"
          >
            Apagar
          </button>
        </div>
      </header>

      <ul className="grid grid-cols-5 gap-3">
        {Object.entries(character.atributos).map(([key, value]) => (
          <li key={key} className="rounded-lg border border-op-border bg-op-surface p-3 text-center">
            <p className="text-xs uppercase text-neutral-400">{key}</p>
            <p className="text-3xl font-bold">{value}</p>
          </li>
        ))}
      </ul>
    </main>
  )
}
