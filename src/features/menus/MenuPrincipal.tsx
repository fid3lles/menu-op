import dado from '@/assets/menu-dado.webp'
import { enterFullscreenLandscape } from '@/lib/orientation'
import type { ResumoFicha } from '@/store/fichasStore'
import { SETA } from './icones'
import type { TelaMenu } from './TelaMenus'

interface Props {
  lista: ResumoFicha[]
  ultima: ResumoFicha | undefined
  versao: string
  onIr: (tela: TelaMenu) => void
  onContinuar: (id: string) => void
}

/**
 * Menu principal (MN-10): capa com o logo à esquerda, como abertura de capítulo, e as opções à direita.
 * "Continuar" só existe se uma ficha já foi aberta; sem fichas, "Criar ficha" fica em destaque.
 */
export function MenuPrincipal({ lista, ultima, versao, onIr, onContinuar }: Props) {
  const vazio = lista.length === 0
  // No navegador, o primeiro toque pede tela cheia e trava em paisagem (P-04).
  const ir = (fazer: () => void) => () => {
    void enterFullscreenLandscape()
    fazer()
  }
  return (
    <section className="view principal" aria-label="Menu principal">
      <div className="capa">
        <div className="luz" />
        <img className="dado" src={dado} alt="" />
        <div className="op-logo" role="img" aria-label="Menu OP">
          <span className="l1">OP</span>
          <span className="l2">MENU</span>
        </div>
        <div className="op-logo-sub">
          Ficha de agente<b>Ordem Paranormal RPG</b>
        </div>
      </div>

      <nav className="op-menu-opc" aria-label="Menu principal">
        {ultima && (
          <button className="op-opc destaque" onClick={ir(() => onContinuar(ultima.id))}>
            {SETA}
            <span className="t">
              Continuar
              <small>
                {[ultima.nome, ultima.classe, ultima.nex !== undefined ? `NEX ${ultima.nex}%` : null].filter(Boolean).join(' · ')}
              </small>
            </span>
            <span />
          </button>
        )}
        <button className={`op-opc${vazio ? ' destaque' : ''}`} onClick={ir(() => onIr('criar'))}>
          {SETA}
          <span className="t">
            Criar ficha
            {vazio && <small>Comece seu primeiro agente</small>}
          </span>
          <span />
        </button>
        <button className="op-opc" disabled={vazio} onClick={ir(() => onIr('selecionar'))}>
          {SETA}
          <span className="t">
            Selecionar ficha
            {vazio && <small>Nenhuma ficha ainda</small>}
          </span>
          {vazio ? <span /> : <span className="qtd">{lista.length}</span>}
        </button>
        <button className="op-opc" onClick={ir(() => onIr('opcoes'))}>
          {SETA}
          <span className="t">Opções</span>
          <span />
        </button>
      </nav>
      <span className="rodape-menu">v{versao} · feito por fã, não oficial</span>
    </section>
  )
}
