import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { FUNDO_ANEIS } from '@/features/sheet/arte'
import { abrirFicha, useFichas } from '@/store/fichasStore'
import pacote from '../../../package.json?raw'
import { CriarFicha } from './CriarFicha'
import { MenuPrincipal } from './MenuPrincipal'
import { Opcoes } from './Opcoes'
import { SelecionarFicha } from './SelecionarFicha'

export type TelaMenu = 'principal' | 'criar' | 'selecionar' | 'opcoes'

const VERSAO: string = (JSON.parse(pacote) as { version?: string }).version ?? '0.1.0'

interface Props {
  /** "Criar ficha → Começar do zero": abre o onboarding. */
  onComecarDoZero: () => void
}

/**
 * Menus antes da ficha (TELA-MENUS, MN-10 a MN-13): o app sempre abre aqui. Mesmo fundo da ficha
 * (vinheta, anéis de runas e grão), sem cabeçalho nem rodapé de Recursos.
 */
export function TelaMenus({ onComecarDoZero }: Props) {
  const [tela, setTela] = useState<TelaMenu>('principal')
  const [bandeja, setBandeja] = useState<ReactNode | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const lista = useFichas((s) => s.lista)
  const ultimaId = useFichas((s) => s.ultima)
  const ultima = lista.find((f) => f.id === ultimaId)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const avisar = useCallback((texto: string) => {
    setAviso(texto)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setAviso(null), 1800)
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const voltar = useCallback(() => setTela('principal'), [])
  const abrir = (id: string) => void abrirFicha(id).then((ok) => !ok && avisar('Essa ficha não foi encontrada'))

  return (
    <div className="op-menus">
      <div className="op-fundo" aria-hidden="true">
        <div className="vinheta" />
        <svg viewBox="0 0 200 200" dangerouslySetInnerHTML={{ __html: FUNDO_ANEIS }} />
        <div className="grao" />
      </div>
      {/* Borda de pincel do logo. */}
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id="op-pincel">
          <feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves={3} seed={7} result="t" />
          <feDisplacementMap in="SourceGraphic" in2="t" scale={4} />
        </filter>
      </svg>

      {tela === 'principal' && <MenuPrincipal lista={lista} ultima={ultima} versao={VERSAO} onIr={setTela} onContinuar={abrir} />}
      {tela === 'criar' && <CriarFicha onVoltar={voltar} onComecarDoZero={onComecarDoZero} onBandeja={setBandeja} />}
      {tela === 'selecionar' && <SelecionarFicha onVoltar={voltar} onAbrir={abrir} onBandeja={setBandeja} avisar={avisar} />}
      {tela === 'opcoes' && <Opcoes versao={VERSAO} onVoltar={voltar} onBandeja={setBandeja} avisar={avisar} />}

      <div className={`op-veu${bandeja ? ' on' : ''}`} onClick={() => setBandeja(null)} />
      {bandeja}
      <div className={`op-toast${aviso ? ' on' : ''}`} role="status">
        {aviso}
      </div>
    </div>
  )
}
