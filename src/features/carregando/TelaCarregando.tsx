import { useEffect, useState } from 'react'
import dado from '@/assets/menu-dado.webp'
import { aquecerDados } from '@/features/dice/aquecer'
import { prepararRetrato } from '@/lib/retratoStorage'
import type { Character } from '@/types/character'

interface Props {
  character: Character
  /** Chamado quando tudo carregou e o fade de saída terminou. */
  onPronto: () => void
}

type Etapa = 'carregando' | 'pronto' | 'sem'

/** Tempo mínimo na tela (evita um piscar) e máximo (nada trava a abertura da ficha). */
const MINIMO = 700
const MAXIMO = 8000
const SAIDA = 280

/**
 * Transição entre o menu e a ficha: prepara o dice tray (cena 3D, texturas, shaders) e o retrato do
 * personagem, para a primeira rolagem e a foto não terem atraso. A ficha já monta por baixo.
 */
export function TelaCarregando({ character, onPronto }: Props) {
  const [dados, setDados] = useState<Etapa>('carregando')
  const [retrato, setRetrato] = useState<Etapa>('carregando')
  const [saindo, setSaindo] = useState(false)

  useEffect(() => {
    let vivo = true
    const inicio = performance.now()
    const tarefas = Promise.all([
      aquecerDados().then(() => vivo && setDados('pronto')),
      prepararRetrato()
        .catch(() => false)
        .then((tem) => vivo && setRetrato(tem ? 'pronto' : 'sem')),
    ])
    const limite = new Promise((r) => setTimeout(r, MAXIMO))
    let t: ReturnType<typeof setTimeout>
    void Promise.race([tarefas, limite]).then(() => {
      if (!vivo) return
      const resta = Math.max(0, MINIMO - (performance.now() - inicio))
      t = setTimeout(() => {
        if (!vivo) return
        setSaindo(true)
        t = setTimeout(onPronto, SAIDA)
      }, resta)
    })
    return () => {
      vivo = false
      clearTimeout(t)
    }
    // Só na abertura da ficha.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const feitas = [dados, retrato].filter((e) => e !== 'carregando').length
  return (
    <div className={`op-carregando${saindo ? ' saindo' : ''}`} role="status" aria-live="polite" aria-label="Abrindo a ficha">
      <div className="luz" />
      <img className="dado" src={dado} alt="" />
      <div className="meio">
        <p className="rotulo">Abrindo a ficha</p>
        <h1>{character.nome || 'Agente sem nome'}</h1>
        <div className="barra" aria-hidden="true">
          <span style={{ width: `${15 + (feitas / 2) * 85}%` }} />
        </div>
        <ul>
          <li className={dados}>{dados === 'carregando' ? 'Preparando os dados…' : 'Dados prontos'}</li>
          <li className={retrato}>
            {retrato === 'carregando' ? 'Carregando o retrato…' : retrato === 'pronto' ? 'Retrato pronto' : 'Sem retrato'}
          </li>
        </ul>
      </div>
    </div>
  )
}
