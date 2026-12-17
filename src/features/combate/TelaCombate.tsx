import { useMemo, useState } from 'react'
import { limitePE } from '@/data/rituais'
import { NEX_PADRAO, recursoDe, type Character } from '@/types/character'
import { DetalhesCombate } from './DetalhesCombate'
import { formaInicial, formasDeAtaque, modificadoresDe } from './formas'
import { ListaCombate } from './ListaCombate'
import { OPCOES_PADRAO, conjurar, desligarAlternadores, rolarAtaque, rolarDano, type OpcoesAtaque } from './rolagens'

interface Props {
  character: Character
}

/**
 * Tela de Combate (TELA-COMBATE.md): o miolo entre o cabeçalho e o rodapé da ficha, com a lista
 * de formas de ataque (armas, rituais, habilidades, outros e cura) e o painel do ataque selecionado.
 * Toda rolagem abre o dice tray 3D; o PE e a SAN baixam no rodapé quando são gastos.
 */
export function TelaCombate({ character }: Props) {
  const formas = useMemo(() => formasDeAtaque(character), [character])
  const [selecionado, setSelecionado] = useState<string | null>(null)
  const [op, setOp] = useState<OpcoesAtaque>(OPCOES_PADRAO)

  const nex = character.nex ?? NEX_PADRAO
  const pe = recursoDe(character, 'pe').atual
  const limite = limitePE(nex)
  // Se a forma sumir (ex.: a granada foi removida do inventário), a seleção não acha nada.
  const forma = formas.find((f) => f.id === selecionado) ?? null
  // Só os modificadores da ficha que valem para a forma selecionada (seção Customizar).
  const mods = useMemo(() => (forma ? modificadoresDe(character, forma) : []), [character, forma])

  function selecionar(id: string) {
    if (id === selecionado) {
      setSelecionado(null)
      return
    }
    const f = formas.find((x) => x.id === id)
    setSelecionado(id)
    // Troca de forma: opções zeradas; a forma escolhida dos rituais de reforço fica lembrada.
    setOp((o) => ({ ...OPCOES_PADRAO, modForma: o.modForma, forma: f ? formaInicial(f) : 'normal' }))
  }

  function rolar(tipo: 'ataque' | 'dano' | 'critico' | 'conjurar') {
    if (!forma) return
    if (tipo === 'ataque' && forma.tipo === 'arma') rolarAtaque(forma, op, mods)
    else if (tipo === 'conjurar' && forma.tipo === 'ritual') conjurar(forma, op, mods)
    else rolarDano(forma, op, mods, tipo === 'critico')
    // Os modificadores voltam a desligado depois de cada rolagem (5.3).
    setOp(desligarAlternadores)
  }

  return (
    <main className="op-miolo cb">
      <ListaCombate formas={formas} character={character} pe={pe} selecionado={selecionado} onSelecionar={selecionar} />
      <DetalhesCombate forma={forma} character={character} pe={pe} limite={limite} op={op} mods={mods} onOpcoes={setOp} onRolar={rolar} />
    </main>
  )
}
