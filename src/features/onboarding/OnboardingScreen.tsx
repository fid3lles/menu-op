interface Props {
  onCancel: () => void
}

/** Placeholder: o fluxo de criação (origem, classe, atributos...) entra aqui. */
export function OnboardingScreen({ onCancel }: Props) {
  return (
    <main className="flex h-full flex-col items-center justify-center gap-4">
      <p className="text-neutral-400">Onboarding de criação de ficha — em construção.</p>
      <button onClick={onCancel} className="rounded-lg border border-op-border px-4 py-2">
        Voltar
      </button>
    </main>
  )
}
