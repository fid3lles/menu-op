import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { PopupConfirma } from '@/components/PopupConfirma'
import { useCharacterStore } from '@/store/characterStore'
import { NEX_PADRAO, type Character } from '@/types/character'
import type { HabilidadeFicha, PoderCatalogo } from '@/types/habilidades'
import { CatalogoHabilidades } from './CatalogoHabilidades'
import { DetalhesHabilidade } from './DetalhesHabilidade'
import { FolhaHabilidade } from './FolhaHabilidade'
import { ListaHabilidades } from './ListaHabilidades'
import { ProgressaoTrilha } from './ProgressaoTrilha'
import { NEX_TRILHA, classeDe, habilidadesDaFicha, origemDe, trilhaDe } from './regras'

interface Props {
  character: Character
}

type Aba = 'habilidades' | 'progressao'
type EstadoFolha = { habilidade: HabilidadeFicha | null; chave: number } | null

/** Campos que a folha pode mudar numa automática (o resto vem sempre do livro). */
const CAMPOS_EDITAVEIS = ['nome', 'nexGanho', 'custoPe', 'preRequisitos', 'efeito', 'pagina'] as const

/**
 * Tela de Habilidades (TELA-HABILIDADES.md): o miolo entre o cabeçalho e o rodapé da ficha, com
 * duas abas — Habilidades (lista agrupada pela fonte + Detalhes) e Progressão (poderes da trilha
 * numa linha do tempo de NEX) — mais o véu, o catálogo de poderes e a folha de edição.
 */
export function TelaHabilidades({ character }: Props) {
  const updateCharacter = useCharacterStore((s) => s.updateCharacter)
  const [aba, setAba] = useState<Aba>('habilidades')
  const [selecionado, setSelecionado] = useState<string | null>(null)
  const [catalogo, setCatalogo] = useState(false)
  const [folha, setFolha] = useState<EstadoFolha>(null)
  const [trocandoTrilha, setTrocandoTrilha] = useState(false)
  const [aviso, setAviso] = useState<{ texto: string; visivel: boolean }>({ texto: '', visivel: false })
  const ultimoAdicionado = useRef<string | null>(null)
  const timerAviso = useRef(0)
  const abaH = useRef<HTMLButtonElement>(null)
  const abaP = useRef<HTMLButtonElement>(null)

  const nex = character.nex ?? NEX_PADRAO
  const classe = classeDe(character.classe)
  const origem = origemDe(character.origem)
  const trilha = trilhaDe(classe, character.trilha)
  const habilidades = useMemo(() => habilidadesDaFicha(character), [character])
  const escolhidas = character.habilidades ?? []
  // Se a habilidade sair da lista (ex.: o NEX baixou), a seleção simplesmente não acha nada.
  const habilidade = habilidades.find((h) => h.id === selecionado) ?? null

  const atuais = () => useCharacterStore.getState().character?.habilidades ?? []
  const salvarEscolhidas = (lista: HabilidadeFicha[]) => updateCharacter({ habilidades: lista })

  const avisar = useCallback((texto: string) => {
    setAviso({ texto, visivel: true })
    clearTimeout(timerAviso.current)
    timerAviso.current = window.setTimeout(() => setAviso((a) => ({ ...a, visivel: false })), 1600)
  }, [])
  useEffect(() => () => clearTimeout(timerAviso.current), [])

  function adicionarDoCatalogo(c: PoderCatalogo) {
    const novo: HabilidadeFicha = { ...structuredClone(c), id: crypto.randomUUID(), nexGanho: nex }
    salvarEscolhidas([...atuais(), novo])
    ultimoAdicionado.current = novo.id
    avisar(`${c.nome} adicionado`)
  }

  function removerDoCatalogo(c: PoderCatalogo) {
    const fora = atuais().filter((h) => h.catalogoId === c.catalogoId)
    if (!fora.length) return
    salvarEscolhidas(atuais().filter((h) => h.catalogoId !== c.catalogoId))
    if (fora.some((h) => h.id === ultimoAdicionado.current)) ultimoAdicionado.current = null
    avisar(`${c.nome} removido`)
  }

  const fecharCatalogo = useCallback(() => {
    setCatalogo(false)
    if (ultimoAdicionado.current) {
      setSelecionado(ultimoAdicionado.current)
      ultimoAdicionado.current = null
    }
  }, [])
  const fecharFolha = useCallback(() => setFolha(null), [])

  function salvarDaFolha(editada: HabilidadeFicha) {
    if (editada.auto) {
      // Automática: guarda só o que mudou em relação ao livro (o custo pela tabela continua valendo).
      const base = habilidadesDaFicha({ ...character, habilidadesEditadas: {} }).find((h) => h.id === editada.id)
      const mudou: Partial<HabilidadeFicha> = {}
      for (const k of CAMPOS_EDITAVEIS) if (editada[k] !== base?.[k]) Object.assign(mudou, { [k]: editada[k] })
      const editadas = { ...character.habilidadesEditadas }
      if (Object.keys(mudou).length) editadas[editada.id] = mudou
      else delete editadas[editada.id]
      updateCharacter({ habilidadesEditadas: editadas })
      setFolha(null)
      avisar('Habilidade salva')
      return
    }
    const lista = atuais()
    const existe = lista.some((h) => h.id === editada.id)
    salvarEscolhidas(existe ? lista.map((h) => (h.id === editada.id ? editada : h)) : [...lista, editada])
    setFolha(null)
    setSelecionado(editada.id)
    if (!existe) setCatalogo(false)
    avisar(existe ? 'Habilidade salva' : `${editada.nome} criada`)
  }

  function remover(alvo: HabilidadeFicha) {
    salvarEscolhidas(atuais().filter((h) => h.id !== alvo.id))
    if (selecionado === alvo.id) setSelecionado(null)
    setFolha(null)
    avisar(`${alvo.nome} removida`)
  }

  function restaurar(alvo: HabilidadeFicha) {
    const editadas = { ...character.habilidadesEditadas }
    delete editadas[alvo.id]
    updateCharacter({ habilidadesEditadas: editadas })
    setFolha(null)
    avisar(`${alvo.nome} restaurada`)
  }

  // Esc fecha a camada de cima (folha, depois catálogo).
  useEffect(() => {
    if (!catalogo && !folha) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (folha) fecharFolha()
      else fecharCatalogo()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [catalogo, folha, fecharFolha, fecharCatalogo])

  // ← → trocam de aba (role="tablist").
  function teclaAbas(e: KeyboardEvent) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    const outra: Aba = aba === 'habilidades' ? 'progressao' : 'habilidades'
    setAba(outra)
    ;(outra === 'habilidades' ? abaH : abaP).current?.focus()
  }

  const comTrilha = !!trilha && nex >= NEX_TRILHA
  return (
    <>
      <main className="op-miolo hab">
        <div className="op-abas" role="tablist" aria-label="Habilidades" onKeyDown={teclaAbas}>
          <button
            ref={abaH}
            className="op-aba"
            role="tab"
            id="aba-hab"
            aria-selected={aba === 'habilidades'}
            aria-controls="painel-hab"
            tabIndex={aba === 'habilidades' ? 0 : -1}
            onClick={() => setAba('habilidades')}
          >
            Habilidades
          </button>
          <button
            ref={abaP}
            className="op-aba"
            role="tab"
            id="aba-prog"
            aria-selected={aba === 'progressao'}
            aria-controls="painel-prog"
            tabIndex={aba === 'progressao' ? 0 : -1}
            onClick={() => setAba('progressao')}
          >
            Progressão
          </button>
          <span className="extra">
            {aba === 'habilidades' ? (
              <>
                <b>{habilidades.length}</b> {habilidades.length === 1 ? 'habilidade' : 'habilidades'}
              </>
            ) : (
              <>
                {comTrilha && (
                  <>
                    Trilha <b>{trilha.nome}</b>
                    <button className="op-trocar-trilha" title="Trocar trilha" aria-label="Trocar trilha" onClick={() => setTrocandoTrilha(true)}>
                      {/* Ícone "refresh" do 16pxls, de Paul Mackenzie (CC BY-SA 4.0). */}
                      <svg viewBox="0 0 16 16" aria-hidden="true">
                        <path
                          fillRule="evenodd"
                          d="M7 12v-2l-4 3 4 3v-2h2.997A6.006 6.006 0 0 0 16 8h-2a4 4 0 0 1-3.996 4H7zM9 2H6.003A6.006 6.006 0 0 0 0 8h2a4 4 0 0 1 3.996-4H9v2l4-3-4-3v2z"
                        />
                      </svg>
                    </button>
                  </>
                )}
                {/* O NEX atual já aparece no cabeçalho da ficha. */}
              </>
            )}
          </span>
        </div>

        {aba === 'habilidades' ? (
          <div className="painel" id="painel-hab" role="tabpanel" aria-labelledby="aba-hab">
            <ListaHabilidades
              habilidades={habilidades}
              nex={nex}
              subtitulos={{ origem: origem?.nome ?? character.origem, classe: classe?.nome ?? character.classe, trilha: trilha?.nome }}
              selecionado={selecionado}
              onSelecionar={(id) => setSelecionado((atual) => (atual === id ? null : id))}
              onAdicionar={() => setCatalogo(true)}
            />
            <DetalhesHabilidade
              habilidade={habilidade}
              nex={nex}
              vazio="Selecione uma habilidade para ver os detalhes."
              acoes={
                habilidade && (
                  <button className="op-btn2" onClick={() => setFolha({ habilidade, chave: Date.now() })}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 20h4L19 9l-4-4L4 16Z" />
                    </svg>
                    Editar
                  </button>
                )
              }
            />
          </div>
        ) : (
          <div className="painel-prog" id="painel-prog" role="tabpanel" aria-labelledby="aba-prog">
            <ProgressaoTrilha
              classe={classe}
              trilha={trilha}
              nex={nex}
              onEscolherClasse={(c) => {
                updateCharacter({ classe: c.nome })
                avisar(`Classe ${c.nome}`)
              }}
              onEscolherTrilha={(t) => {
                updateCharacter({ trilha: t.nome })
                avisar(`Trilha ${t.nome} escolhida`)
              }}
            />
          </div>
        )}
      </main>

      <div
        className={`op-veu${catalogo || folha ? ' on' : ''}`}
        onClick={() => (folha ? fecharFolha() : fecharCatalogo())}
        aria-hidden="true"
      />
      <CatalogoHabilidades
        aberto={catalogo}
        classe={classe}
        nex={nex}
        escolhidas={escolhidas}
        onFechar={fecharCatalogo}
        onAdicionar={adicionarDoCatalogo}
        onRemover={removerDoCatalogo}
        onCriar={() => setFolha({ habilidade: null, chave: Date.now() })}
      />
      {folha && (
        <FolhaHabilidade
          key={folha.chave}
          habilidade={folha.habilidade}
          editada={!!folha.habilidade && !!character.habilidadesEditadas?.[folha.habilidade.id]}
          nexAtual={nex}
          onSalvar={salvarDaFolha}
          onRemover={remover}
          onRestaurar={restaurar}
          onFechar={fecharFolha}
        />
      )}
      {trocandoTrilha && trilha && (
        <PopupConfirma
          titulo="Trocar de trilha"
          confirmar="Trocar"
          onConfirmar={() => {
            updateCharacter({ trilha: undefined })
            setTrocandoTrilha(false)
          }}
          onCancelar={() => setTrocandoTrilha(false)}
        >
          Deixar a trilha <b>{trilha.nome}</b> e escolher outra? Os poderes dela saem da lista de habilidades.
        </PopupConfirma>
      )}
      <div className={`op-toast${aviso.visivel ? ' on' : ''}`} role="status">
        {aviso.texto}
      </div>
    </>
  )
}
