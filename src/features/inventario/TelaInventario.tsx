import { useCallback, useEffect, useRef, useState } from 'react'
import { PREFIXO_PERSONALIZADO } from '@/data/itens'
import { apagarMidia, salvarMidia } from '@/lib/midiaStorage'
import { useCharacterStore } from '@/store/characterStore'
import type { Character } from '@/types/character'
import type { ItemCatalogo, ItemInventario } from '@/types/itens'
import { CatalogoItens } from './CatalogoItens'
import { DetalhesItem } from './DetalhesItem'
import { FolhaItem } from './FolhaItem'
import { ListaInventario } from './ListaInventario'

interface Props {
  character: Character
}

type EstadoFolha = { item: ItemInventario | null; remover: boolean; chave: number } | null

/**
 * Tela de Inventário (TELA-INVENTARIO.md): o miolo entre o cabeçalho e o rodapé da ficha, com a
 * Lista à esquerda e os Detalhes à direita, mais o véu, o pop-up do catálogo e a folha de edição.
 */
export function TelaInventario({ character }: Props) {
  const updateCharacter = useCharacterStore((s) => s.updateCharacter)
  const itens = character.inventario ?? []
  const [selecionado, setSelecionado] = useState<string | null>(null)
  const [catalogo, setCatalogo] = useState(false)
  const [folha, setFolha] = useState<EstadoFolha>(null)
  const [aviso, setAviso] = useState<{ texto: string; visivel: boolean }>({ texto: '', visivel: false })
  const ultimoAdicionado = useRef<string | null>(null)
  const timerAviso = useRef(0)

  const salvarItens = useCallback((lista: ItemInventario[]) => updateCharacter({ inventario: lista }), [updateCharacter])

  const avisar = useCallback((texto: string) => {
    setAviso({ texto, visivel: true })
    clearTimeout(timerAviso.current)
    // Some só a visibilidade: o texto fica até o fade-out terminar.
    timerAviso.current = window.setTimeout(() => setAviso((a) => ({ ...a, visivel: false })), 1600)
  }, [])
  useEffect(() => () => clearTimeout(timerAviso.current), [])

  const item = itens.find((i) => i.id === selecionado) ?? null

  function adicionarDoCatalogo(c: ItemCatalogo) {
    // Item personalizado: copia o molde inteiro (com melhorias) e continua sem catalogoId.
    const molde = c.catalogoId.startsWith(PREFIXO_PERSONALIZADO)
      ? (useCharacterStore.getState().character?.itensPersonalizados ?? []).find(
          (p) => PREFIXO_PERSONALIZADO + p.id === c.catalogoId,
        )
      : undefined
    const novo: ItemInventario = molde
      ? { ...structuredClone(molde), id: crypto.randomUUID() }
      : { ...structuredClone(c), id: crypto.randomUUID(), melhorias: [] }
    salvarItens([...(useCharacterStore.getState().character?.inventario ?? []), novo])
    ultimoAdicionado.current = novo.id
    avisar(`${c.nome} adicionado`)
  }

  const fecharCatalogo = useCallback(() => {
    setCatalogo(false)
    // Ao fechar, o último item adicionado fica selecionado.
    if (ultimoAdicionado.current) {
      setSelecionado(ultimoAdicionado.current)
      ultimoAdicionado.current = null
    }
  }, [])

  const fecharFolha = useCallback(() => setFolha(null), [])

  async function salvarDaFolha(editado: ItemInventario, foto: File | null | 'remover') {
    let final = editado
    if (foto === 'remover' && editado.imagemId) {
      void apagarMidia(editado.imagemId)
      final = { ...editado, imagemId: undefined }
    } else if (foto instanceof File) {
      // Chave nova a cada troca, para a imagem atualizar na tela.
      const chave = `item:${editado.id}:${Date.now()}`
      try {
        await salvarMidia(chave, foto)
        if (editado.imagemId) void apagarMidia(editado.imagemId)
        final = { ...editado, imagemId: chave }
      } catch {
        avisar('Não foi possível salvar a foto')
      }
    }
    const atuais = useCharacterStore.getState().character?.inventario ?? []
    const existe = atuais.some((i) => i.id === final.id)
    if (existe) salvarItens(atuais.map((i) => (i.id === final.id ? final : i)))
    else {
      // Item criado agora: vai para o inventário e fica guardado como molde em "Personalizados".
      // O molde não leva a foto, que pertence ao item do inventário.
      const moldes = useCharacterStore.getState().character?.itensPersonalizados ?? []
      const molde: ItemInventario = { ...structuredClone(final), id: crypto.randomUUID(), imagemId: undefined }
      updateCharacter({ inventario: [...atuais, final], itensPersonalizados: [...moldes, molde] })
    }
    setFolha(null)
    setSelecionado(final.id)
    if (!existe) setCatalogo(false)
    avisar(existe ? 'Item salvo' : `${final.nome} criado`)
  }

  function remover(alvo: ItemInventario) {
    if (alvo.imagemId) void apagarMidia(alvo.imagemId)
    salvarItens(itens.filter((i) => i.id !== alvo.id))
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
        <ListaInventario
          itens={itens}
          forca={character.atributos.for}
          selecionado={selecionado}
          onSelecionar={(id) => setSelecionado((atual) => (atual === id ? null : id))}
          onReordenar={salvarItens}
          onAdicionar={() => setCatalogo(true)}
        />
        <DetalhesItem
          item={item}
          vazio="Selecione um item para ver os detalhes."
          acoesFlutuantes
          acoes={
            item && (
              <button className="op-btn2" onClick={() => setFolha({ item, remover: false, chave: Date.now() })}>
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
      <CatalogoItens
        aberto={catalogo}
        onFechar={fecharCatalogo}
        onAdicionar={adicionarDoCatalogo}
        onCriar={() => setFolha({ item: null, remover: false, chave: Date.now() })}
        personalizados={character.itensPersonalizados ?? []}
      />
      {folha && (
        <FolhaItem
          key={folha.chave}
          item={folha.item}
          aberta
          pedirRemocao={folha.remover}
          onSalvar={(it, foto) => void salvarDaFolha(it, foto)}
          onRemover={remover}
          onFechar={fecharFolha}
        />
      )}
      <div className={`op-toast${aviso.visivel ? ' on' : ''}`} role="status">
        {aviso.texto}
      </div>
    </>
  )
}
