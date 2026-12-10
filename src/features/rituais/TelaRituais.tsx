import { useCallback, useEffect, useRef, useState } from 'react'
import { dtRitual } from '@/data/rituais'
import { useCharacterStore } from '@/store/characterStore'
import { NEX_PADRAO, type Character } from '@/types/character'
import type { ElementoRitual, RitualCatalogo, RitualFicha } from '@/types/rituais'
import { CatalogoRituais } from './CatalogoRituais'
import { DetalhesRitual } from './DetalhesRitual'
import { FolhaRitual } from './FolhaRitual'
import { GradeRituais } from './GradeRituais'

interface Props {
  character: Character
}

type EstadoFolha = { ritual: RitualFicha | null; chave: number } | null

/**
 * Tela de Rituais (TELA-RITUAIS.md): o miolo entre o cabeçalho e o rodapé da ficha, com a grade
 * de rituais à esquerda e os Detalhes à direita, mais o véu, o catálogo e a folha de edição.
 * Nesta versão é só de consulta: conjurar fica para a tela Combate.
 */
export function TelaRituais({ character }: Props) {
  const updateCharacter = useCharacterStore((s) => s.updateCharacter)
  const rituais = character.rituais ?? []
  const [selecionado, setSelecionado] = useState<string | null>(null)
  const [catalogo, setCatalogo] = useState(false)
  const [folha, setFolha] = useState<EstadoFolha>(null)
  const [aviso, setAviso] = useState<{ texto: string; visivel: boolean }>({ texto: '', visivel: false })
  const ultimoAdicionado = useRef<string | null>(null)
  const timerAviso = useRef(0)

  // RI-02: recalcula com o NEX e a Presença atuais.
  const dt = dtRitual(character.nex ?? NEX_PADRAO, character.atributos.pre)

  const salvarRituais = useCallback((lista: RitualFicha[]) => updateCharacter({ rituais: lista }), [updateCharacter])
  const atuais = () => useCharacterStore.getState().character?.rituais ?? []

  const avisar = useCallback((texto: string) => {
    setAviso({ texto, visivel: true })
    clearTimeout(timerAviso.current)
    timerAviso.current = window.setTimeout(() => setAviso((a) => ({ ...a, visivel: false })), 1600)
  }, [])
  useEffect(() => () => clearTimeout(timerAviso.current), [])

  const ritual = rituais.find((r) => r.id === selecionado) ?? null

  // RI-04: o ritual do catálogo é copiado para a ficha.
  function adicionarDoCatalogo(c: RitualCatalogo, elemento?: ElementoRitual) {
    const novo: RitualFicha = { ...structuredClone(c), id: crypto.randomUUID(), elemento: elemento ?? c.elemento }
    salvarRituais([...atuais(), novo])
    ultimoAdicionado.current = novo.id
    avisar(`${c.nome} adicionado`)
  }

  function removerDoCatalogo(c: RitualCatalogo) {
    const fora = atuais().filter((r) => r.catalogoId === c.catalogoId)
    if (!fora.length) return
    salvarRituais(atuais().filter((r) => r.catalogoId !== c.catalogoId))
    if (fora.some((r) => r.id === selecionado)) setSelecionado(null)
    if (fora.some((r) => r.id === ultimoAdicionado.current)) ultimoAdicionado.current = null
    avisar(`${c.nome} removido`)
  }

  const fecharCatalogo = useCallback(() => {
    setCatalogo(false)
    // Ao fechar, o último ritual adicionado fica selecionado.
    if (ultimoAdicionado.current) {
      setSelecionado(ultimoAdicionado.current)
      ultimoAdicionado.current = null
    }
  }, [])
  const fecharFolha = useCallback(() => setFolha(null), [])

  function salvarDaFolha(editado: RitualFicha) {
    const lista = atuais()
    const existe = lista.some((r) => r.id === editado.id)
    salvarRituais(existe ? lista.map((r) => (r.id === editado.id ? editado : r)) : [...lista, editado])
    setFolha(null)
    setSelecionado(editado.id)
    if (!existe) setCatalogo(false)
    avisar(existe ? 'Ritual salvo' : `${editado.nome} criado`)
  }

  function remover(alvo: RitualFicha) {
    salvarRituais(atuais().filter((r) => r.id !== alvo.id))
    if (selecionado === alvo.id) setSelecionado(null)
    setFolha(null)
    avisar(`${alvo.nome} removido`)
  }

  // Esc fecha a camada de cima (folha, depois catálogo).
  useEffect(() => {
    if (!catalogo && !folha) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (folha) fecharFolha()
      else fecharCatalogo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [catalogo, folha, fecharFolha, fecharCatalogo])

  return (
    <>
      <main className="op-miolo">
        <GradeRituais
          rituais={rituais}
          selecionado={selecionado}
          onSelecionar={(id) => setSelecionado((atual) => (atual === id ? null : id))}
          onReordenar={salvarRituais}
          onAdicionar={() => setCatalogo(true)}
        />
        <DetalhesRitual
          ritual={ritual}
          dt={dt}
          vazio="Selecione um ritual para ver os detalhes."
          acoes={
            ritual && (
              <button className="op-btn2" onClick={() => setFolha({ ritual, chave: Date.now() })}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 20h4L19 9l-4-4L4 16Z" />
                </svg>
                Editar
              </button>
            )
          }
        />
      </main>

      <div
        className={`op-veu${catalogo || folha ? ' on' : ''}`}
        onClick={() => (folha ? fecharFolha() : fecharCatalogo())}
        aria-hidden="true"
      />
      <CatalogoRituais
        aberto={catalogo}
        conhecidos={rituais}
        dt={dt}
        onFechar={fecharCatalogo}
        onAdicionar={adicionarDoCatalogo}
        onRemover={removerDoCatalogo}
        onCriar={() => setFolha({ ritual: null, chave: Date.now() })}
      />
      {folha && (
        <FolhaRitual key={folha.chave} ritual={folha.ritual} onSalvar={salvarDaFolha} onRemover={remover} onFechar={fecharFolha} />
      )}
      <div className={`op-toast${aviso.visivel ? ' on' : ''}`} role="status">
        {aviso.texto}
      </div>
    </>
  )
}
