import { useCallback, useState } from 'react'
import { pedidoDeTeste, useRolagem } from '@/features/dice/rolagem'
import { ATRIBUTOS, PERICIAS, nomeDoGrau, type PericiaId } from '@/data/pericias'
import { RECURSOS } from '@/data/recursos'
import type { SecaoMenu } from '@/data/secoesMenu'
import type { ParametrosTeste } from '@/lib/dice'
import { useCharacterStore } from '@/store/characterStore'
import {
  DESLOCAMENTO_PADRAO,
  NEX_PADRAO,
  periciaDe,
  recursoDe,
  type AttributeKey,
  type Character,
  type RecursoKey,
} from '@/types/character'
import { AjusteRecursoFolha } from './AjusteRecursoFolha'
import { FUNDO_ANEIS, PEGADA } from './arte'
import { Atributos } from './Atributos'
import { Defesa } from './Defesa'
import { MenuFichaFolha } from './MenuFichaFolha'
import { Pericias } from './Pericias'
import { Recursos } from './Recursos'
import { Retrato } from './Retrato'
import { SecaoFolha } from './SecaoFolha'
import { TelaInventario } from '@/features/inventario/TelaInventario'
import { TelaCombate } from '@/features/combate/TelaCombate'
import { TelaHabilidades } from '@/features/habilidades/TelaHabilidades'
import { TelaRituais } from '@/features/rituais/TelaRituais'

interface Props {
  character: Character
  /** "Voltar para o menu" (Opções): mostra a tela inicial sem apagar a ficha. */
  onVoltarMenu: () => void
}

/** Partes da ficha que o modo de edição altera. */
type Rascunho = Pick<Character, 'atributos' | 'defesa' | 'pericias'>
const rascunhoDe = (c: Character): Rascunho => ({ atributos: c.atributos, defesa: c.defesa, pericias: c.pericias })

/**
 * TelaPrincipal — a ficha do agente com o celular deitado:
 * cabeçalho (nome, classe, origem, NEX, deslocamento), Atributos + Defesa · Retrato · Perícias e rodapé de Recursos.
 */
export function SheetScreen({ character, onVoltarMenu }: Props) {
  const updateCharacter = useCharacterStore((s) => s.updateCharacter)
  /** Atributo da rolagem aberta no dice tray (destaca o disco). */
  const atributoRolando = useRolagem((s) => s.pedido?.origem) as AttributeKey | undefined
  const [ajuste, setAjuste] = useState<RecursoKey | null>(null)
  const [menu, setMenu] = useState(false)
  const [secao, setSecao] = useState<SecaoMenu | null>(null)
  /** Miolo mostrado entre o cabeçalho e o rodapé (que não mudam). */
  const [tela, setTela] = useState<'ficha' | 'inventario' | 'rituais' | 'habilidades' | 'combate'>('ficha')
  /**
   * Modo de edição da ficha: libera os números de Atributos, Defesa e Perícias. As mudanças vão para
   * um rascunho e só entram na ficha ao confirmar (✓); descartar (lixeira) ou sair sem mudar (×) não grava nada.
   */
  const [rascunho, setRascunho] = useState<Rascunho | null>(null)
  const editando = rascunho !== null
  const ficha: Character = rascunho ? { ...character, ...rascunho } : character
  const alterou = !!rascunho && JSON.stringify(rascunho) !== JSON.stringify(rascunhoDe(character))
  const mudarRascunho = (parcial: Partial<Rascunho>) => setRascunho((r) => (r ? { ...r, ...parcial } : r))

  function botaoEdicao() {
    if (!rascunho) setRascunho(rascunhoDe(character))
    else {
      if (alterou) updateCharacter(rascunho)
      setRascunho(null)
    }
  }

  const recursos = {
    pv: recursoDe(character, 'pv'),
    san: recursoDe(character, 'san'),
    pe: recursoDe(character, 'pe'),
  }
  const deslocamento = character.deslocamento ?? DESLOCAMENTO_PADRAO
  const nex = character.nex ?? NEX_PADRAO

  function escolherSecao(s: SecaoMenu) {
    if (s === 'ficha' || s === 'inventario' || s === 'rituais' || s === 'habilidades' || s === 'combate') {
      setTela(s)
      setRascunho(null)
    } else setSecao(s)
  }

  function rolar(titulo: string, atributo: AttributeKey, params: ParametrosTeste, nomeGrau?: string) {
    useRolagem.getState().rolar(pedidoDeTeste(titulo, params, nomeGrau, atributo))
  }

  function rolarAtributo(key: AttributeKey) {
    const a = ATRIBUTOS[key]
    rolar(`${a.nome} · ${a.sigla}`, key, { atributo: character.atributos[key] })
  }

  function rolarPericia(id: PericiaId) {
    const def = PERICIAS.find((p) => p.id === id)!
    const { grau, bonus } = periciaDe(character, id)
    rolar(
      `${def.nome} · ${ATRIBUTOS[def.atributo].sigla}`,
      def.atributo,
      { atributo: character.atributos[def.atributo], grau, bonusFixo: bonus },
      nomeDoGrau(grau),
    )
  }

  const fecharAjuste = useCallback(() => setAjuste(null), [])
  const fecharMenu = useCallback(() => setMenu(false), [])
  const fecharSecao = useCallback(() => setSecao(null), [])

  const recursoAjustado = RECURSOS.find((r) => r.key === ajuste)

  return (
    <div className="op-tela">
      <div className="op-fundo" aria-hidden="true">
        <div className="vinheta" />
        <svg viewBox="0 0 200 200" dangerouslySetInnerHTML={{ __html: FUNDO_ANEIS }} />
        <div className="grao" />
      </div>

      <header className="op-cabecalho">
        <h1 className="nome">{character.nome}</h1>
        <div className="info">
          <b>Classe</b>
          <span>{character.classe || '—'}</span>
        </div>
        <div className="info">
          <b>Origem</b>
          <span>{character.origem || '—'}</span>
        </div>
        <div className="fim">
          <div className="marcador nex" title="NEX" role="img" aria-label={`NEX ${nex}%`}>
            <b className="rotulo-nex" aria-hidden="true">NEX</b>
            <span aria-hidden="true">
              {nex}
              <small>%</small>
            </span>
          </div>
          <div className="marcador desl" title="Deslocamento" role="img" aria-label={`Deslocamento ${deslocamento} metros`}>
            <svg className="pegada" viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: PEGADA }} />
            <span aria-hidden="true">
              {deslocamento}
              <small>m</small>
            </span>
          </div>
          <button className="menu" aria-label="Menu da ficha" onClick={() => setMenu(true)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          </button>
        </div>
      </header>

      {tela === 'inventario' ? (
        <TelaInventario character={character} />
      ) : tela === 'rituais' ? (
        <TelaRituais character={character} />
      ) : tela === 'habilidades' ? (
        <TelaHabilidades character={character} />
      ) : tela === 'combate' ? (
        <TelaCombate character={character} />
      ) : (
        <main className={`op-corpo${editando ? ' editando' : ''}`}>
          <div className="col-atr">
            <div className="op-edicao-ficha">
              <button
                className={`op-editar-ficha${editando ? ' on' : ''}${alterou ? ' confirmar' : ''}`}
                aria-pressed={editando}
                aria-label={!editando ? 'Editar valores da ficha' : alterou ? 'Confirmar alterações' : 'Sair da edição'}
                title={!editando ? 'Editar ficha' : alterou ? 'Confirmar alterações' : 'Sair da edição'}
                onClick={botaoEdicao}
              >
                {!editando ? (
                  <svg viewBox="0 0 1024 1024" aria-hidden="true">
                    <path d="M904 512h-56c-4.4 0-8 3.6-8 8v320H184V184h320c4.4 0 8-3.6 8-8v-56c0-4.4-3.6-8-8-8H144c-17.7 0-32 14.3-32 32v736c0 17.7 14.3 32 32 32h736c17.7 0 32-14.3 32-32V520c0-4.4-3.6-8-8-8zM355.9 534.9L354 653.8c-0.1 8.9 7.1 16.2 16 16.2h0.4l118-2.9c2-0.1 4-0.9 5.4-2.3l415.9-415c3.1-3.1 3.1-8.2 0-11.3L785.4 114.3c-1.6-1.6-3.6-2.3-5.7-2.3s-4.1 0.8-5.7 2.3l-415.8 415a8.3 8.3 0 0 0-2.3 5.6z m63.5 23.6L779.7 199l45.2 45.1-360.5 359.7-45.7 1.1 0.7-46.4z" />
                  </svg>
                ) : alterou ? (
                  <svg className="traco" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4.5 12.5l5 5 10-11" />
                  </svg>
                ) : (
                  <svg className="traco" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                )}
              </button>
              {alterou && (
                <button className="op-descartar-ficha" aria-label="Descartar alterações" title="Descartar alterações" onClick={() => setRascunho(null)}>
                  <svg viewBox="-3 0 32 32" aria-hidden="true">
                    <path transform="translate(-261 -205)" d="M268,220 C268,219.448 268.448,219 269,219 C269.552,219 270,219.448 270,220 L270,232 C270,232.553 269.552,233 269,233 C268.448,233 268,232.553 268,232 L268,220 L268,220 Z M273,220 C273,219.448 273.448,219 274,219 C274.552,219 275,219.448 275,220 L275,232 C275,232.553 274.552,233 274,233 C273.448,233 273,232.553 273,232 L273,220 L273,220 Z M278,220 C278,219.448 278.448,219 279,219 C279.552,219 280,219.448 280,220 L280,232 C280,232.553 279.552,233 279,233 C278.448,233 278,232.553 278,232 L278,220 L278,220 Z M263,233 C263,235.209 264.791,237 267,237 L281,237 C283.209,237 285,235.209 285,233 L285,217 L263,217 L263,233 L263,233 Z M277,209 L271,209 L271,208 C271,207.447 271.448,207 272,207 L276,207 C276.552,207 277,207.447 277,208 L277,209 L277,209 Z M285,209 L279,209 L279,207 C279,205.896 278.104,205 277,205 L271,205 C269.896,205 269,205.896 269,207 L269,209 L263,209 C261.896,209 261,209.896 261,211 L261,213 C261,214.104 261.895,214.999 262.999,215 L285.002,215 C286.105,214.999 287,214.104 287,213 L287,211 C287,209.896 286.104,209 285,209 L285,209 Z" />
                  </svg>
                </button>
              )}
            </div>
            <Atributos
              valores={ficha.atributos}
              ativo={atributoRolando}
              editando={editando}
              onRolar={rolarAtributo}
              onMudar={(key, v) => mudarRascunho({ atributos: { ...ficha.atributos, [key]: v } })}
            />
            <Defesa character={ficha} editando={editando} onMudar={(defesa) => mudarRascunho({ defesa })} />
          </div>
          <div className="col-foto">
            <Retrato />
          </div>
          <div className="col-per">
            <Pericias
              character={ficha}
              editando={editando}
              onRolar={rolarPericia}
              onMudar={(id, total) => {
                const { grau } = periciaDe(ficha, id)
                const bonus = total - grau
                mudarRascunho({ pericias: { ...ficha.pericias, [id]: { grau, bonus: bonus || undefined } } })
              }}
            />
          </div>
        </main>
      )}

      <Recursos
        valores={recursos}
        onAbrir={setAjuste}
        onMenu={escolherSecao}
        secaoAtual={tela === 'ficha' ? undefined : tela}
      />

      {recursoAjustado && (
        <AjusteRecursoFolha
          sigla={recursoAjustado.sigla}
          nome={recursoAjustado.nome}
          recurso={recursos[recursoAjustado.key]}
          onMudar={(r) => updateCharacter({ recursos: { ...character.recursos, [recursoAjustado.key]: r } })}
          onFechar={fecharAjuste}
        />
      )}
      {menu && <MenuFichaFolha character={character} onFechar={fecharMenu} onVoltarMenu={onVoltarMenu} />}
      {secao && <SecaoFolha secao={secao} onFechar={fecharSecao} />}
    </div>
  )
}
