import type { Recurso } from '@/types/character'
import { Folha } from './Folha'

interface Props {
  sigla: string
  nome: string
  recurso: Recurso
  onMudar: (recurso: Recurso) => void
  onFechar: () => void
}

const PASSOS = [-5, -1, 1, 5]

/** Ajuste de PV/SAN/PE: dano, cura ou gasto, e o máximo editável. */
export function AjusteRecursoFolha({ sigla, nome, recurso, onMudar, onFechar }: Props) {
  const { atual, max } = recurso
  const mudarAtual = (delta: number) =>
    onMudar({ max, atual: Math.min(max, Math.max(0, atual + delta)) })

  return (
    <Folha
      rotulo={`Ajustar ${nome}`}
      className="op-ajuste"
      onFechar={onFechar}
    >
      <div className="h" style={{ ['--cor' as string]: `var(--${sigla.toLowerCase()})` }}>
        <span className="sigla">{sigla}</span>
        <span className="op-rotulo">{nome}</span>
      </div>
      <div className="valor" aria-live="polite">
        {atual}
        <small> / {max}</small>
      </div>
      <div className="botoes">
        {PASSOS.map((d) => (
          <button
            key={d}
            className={`op-btn-sec${d < 0 ? ' perigo' : ''}`}
            onClick={() => mudarAtual(d)}
            disabled={(d < 0 && atual === 0) || (d > 0 && atual === max)}
            aria-label={`${d > 0 ? 'Recuperar' : 'Perder'} ${Math.abs(d)}`}
          >
            {d > 0 ? `+${d}` : `−${-d}`}
          </button>
        ))}
      </div>
      <label className="max">
        <span className="op-rotulo">Máximo</span>
        <input
          className="op-campo"
          type="number"
          inputMode="numeric"
          min={0}
          value={max}
          onChange={(e) => {
            const novo = Math.max(0, Math.floor(Number(e.target.value) || 0))
            onMudar({ max: novo, atual: Math.min(atual, novo) })
          }}
        />
      </label>
    </Folha>
  )
}
