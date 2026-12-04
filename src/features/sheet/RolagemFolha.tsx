import { useEffect, useState } from 'react'
import { explicarEscolha, somaDetalhada, type ResultadoTeste } from '@/lib/dice'
import { Folha } from './Folha'

export interface Rolagem {
  /** Muda a cada rolagem para reiniciar a animação. */
  id: number
  titulo: string
  resultado: ResultadoTeste
  nomeGrau?: string
}

interface Props {
  rolagem: Rolagem
  onRolarDeNovo: () => void
  onFechar: () => void
}

const DURACAO = 600
const reduzMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const sortearFaces = (n: number) => Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 20))

/** Resultado de uma rolagem: total grande, dados mantidos/descartados e a soma detalhada. */
export function RolagemFolha({ rolagem, onRolarDeNovo, onFechar }: Props) {
  const { resultado: r } = rolagem
  // Animação: os dados "giram" mostrando faces aleatórias antes de assentar.
  // O componente é remontado a cada rolagem (key = rolagem.id).
  const [faces, setFaces] = useState<number[] | null>(() => (reduzMovimento() ? null : sortearFaces(r.dados.length)))

  useEffect(() => {
    if (reduzMovimento()) return
    const sortear = () => setFaces(sortearFaces(r.dados.length))
    const intervalo = setInterval(sortear, 60)
    const fim = setTimeout(() => {
      clearInterval(intervalo)
      setFaces(null)
    }, DURACAO)
    return () => {
      clearInterval(intervalo)
      clearTimeout(fim)
    }
  }, [r.dados.length])

  const girando = faces !== null
  const critico = !girando && r.natural20
  const motivo = explicarEscolha(r)

  return (
    <Folha
      rotulo={`Rolagem de ${rolagem.titulo}`}
      className={`op-rolagem-res${critico ? ' crit' : ''}${girando ? ' girando' : ''}`}
      onFechar={onFechar}
    >
      <div className="h">
        <span>
          <span className="op-rotulo">{rolagem.titulo}</span>
          {critico && <span className="crit-txt">20 natural · sucesso automático</span>}
        </span>
        <span className="t" aria-live="polite">
          {girando ? '–' : r.total}
        </span>
      </div>
      <div className="dd" aria-label={girando ? 'Rolando' : `Dados: ${r.dados.join(', ')}`}>
        {(faces ?? r.dados).map((v, i) => (
          <span key={i} className={!girando && i === r.indice ? 'k' : undefined}>
            {v}
          </span>
        ))}
      </div>
      {!girando && (
        <>
          <div className="op-maquina">{somaDetalhada(r, rolagem.nomeGrau)}</div>
          {motivo && <p className="motivo">{motivo}</p>}
        </>
      )}
      <div className="acoes">
        <button className="op-btn" onClick={onRolarDeNovo}>
          Rolar
        </button>
      </div>
    </Folha>
  )
}
