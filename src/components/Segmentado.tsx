/** Controle segmentado (escolha única) das folhas de edição. */
export function Segmentado<T extends string | number>({
  opcoes,
  valor,
  onMudar,
  cat,
  rotulo,
}: {
  opcoes: [T, string][]
  valor: T
  onMudar: (v: T) => void
  /** Botões estreitos e iguais (categorias, círculos). */
  cat?: boolean
  rotulo: string
}) {
  return (
    <div className={`op-seg${cat ? ' cat' : ''}`} role="radiogroup" aria-label={rotulo}>
      {opcoes.map(([v, nome]) => (
        <button type="button" key={String(v)} role="radio" aria-checked={v === valor} className={v === valor ? 'on' : undefined} onClick={() => onMudar(v)}>
          {nome}
        </button>
      ))}
    </div>
  )
}
