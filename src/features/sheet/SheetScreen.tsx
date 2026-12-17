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
}

/**
 * TelaPrincipal — a ficha do agente com o celular deitado:
 * cabeçalho (nome, classe, origem, NEX, deslocamento), Atributos + Defesa · Retrato · Perícias e rodapé de Recursos.
 */
export function SheetScreen({ character }: Props) {
  const updateCharacter = useCharacterStore((s) => s.updateCharacter)
  /** Atributo da rolagem aberta no dice tray (destaca o disco). */
  const atributoRolando = useRolagem((s) => s.pedido?.origem) as AttributeKey | undefined
  const [ajuste, setAjuste] = useState<RecursoKey | null>(null)
  const [menu, setMenu] = useState(false)
  const [secao, setSecao] = useState<SecaoMenu | null>(null)
  /** Miolo mostrado entre o cabeçalho e o rodapé (que não mudam). */
  const [tela, setTela] = useState<'ficha' | 'inventario' | 'rituais' | 'habilidades' | 'combate'>('ficha')

  const recursos = {
    pv: recursoDe(character, 'pv'),
    san: recursoDe(character, 'san'),
    pe: recursoDe(character, 'pe'),
  }
  const deslocamento = character.deslocamento ?? DESLOCAMENTO_PADRAO
  const nex = character.nex ?? NEX_PADRAO

  function escolherSecao(s: SecaoMenu) {
    if (s === 'ficha' || s === 'inventario' || s === 'rituais' || s === 'habilidades' || s === 'combate') setTela(s)
    else setSecao(s)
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
        <main className="op-corpo">
          <div className="col-atr">
            <Atributos valores={character.atributos} ativo={atributoRolando} onRolar={rolarAtributo} />
            <Defesa character={character} onMudar={(defesa) => updateCharacter({ defesa })} />
          </div>
          <div className="col-foto">
            <Retrato />
          </div>
          <div className="col-per">
            <Pericias character={character} onRolar={rolarPericia} />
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
      {menu && <MenuFichaFolha character={character} onFechar={fecharMenu} />}
      {secao && <SecaoFolha secao={secao} onFechar={fecharSecao} />}
    </div>
  )
}
