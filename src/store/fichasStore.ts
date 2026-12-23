import { create } from 'zustand'
import { apagarChave, gravarJson, lerJson } from '@/lib/armazenamento'
import { CharacterImportError, downloadCharacterJson, parseCharacterJson } from '@/lib/characterIO'
import {
  apagarMidiasDaFicha,
  apagarTodasMidias,
  copiarMidiasDaFicha,
  definirFichaDasMidias,
  migrarMidiasSemFicha,
} from '@/lib/midiaStorage'
import { carregarRetratoUrl, salvarRetratoDaFicha } from '@/lib/retratoStorage'
import type { Character } from '@/types/character'
import { useCharacterStore } from './characterStore'

/**
 * Várias fichas por aparelho (MN-01, D-02, D-03).
 *   menu-op:fichas       → índice leve (ResumoFicha[]) para o menu e a grade
 *   menu-op:ficha:<id>   → a ficha completa
 *   menu-op:ultima       → id da última ficha aberta ("Continuar")
 * A ficha aberta vive em `useCharacterStore`; cada mudança nela é gravada aqui sozinha.
 */
export interface ResumoFicha {
  id: string
  nome: string
  classe?: string
  nex?: number
  ultimaAbertura: string
  criadaEm: string
}

const CH_INDICE = 'menu-op:fichas'
const CH_ULTIMA = 'menu-op:ultima'
const CH_ANTIGA = 'menu-op:character'
const chFicha = (id: string) => `menu-op:ficha:${id}`

interface FichasState {
  carregado: boolean
  /** Abertas mais recentemente primeiro. */
  lista: ResumoFicha[]
  ultima: string | null
  /** Criadas ou duplicadas nesta sessão (ganham contorno na grade). */
  novas: string[]
}

export const useFichas = create<FichasState>()(() => ({ carregado: false, lista: [], ultima: null, novas: [] }))

const agora = () => new Date().toISOString()
const ordenar = (l: ResumoFicha[]) => [...l].sort((a, b) => b.ultimaAbertura.localeCompare(a.ultimaAbertura))
const resumoDe = (c: Character, base?: Partial<ResumoFicha>): ResumoFicha => ({
  id: c.id,
  nome: c.nome,
  classe: c.classe,
  nex: c.nex,
  ultimaAbertura: base?.ultimaAbertura ?? agora(),
  criadaEm: base?.criadaEm ?? c.criadoEm ?? agora(),
})

function definirLista(lista: ResumoFicha[], ultima = useFichas.getState().ultima) {
  const ordenada = ordenar(lista)
  useFichas.setState({ lista: ordenada, ultima })
  void gravarJson(CH_INDICE, ordenada)
  if (ultima) void gravarJson(CH_ULTIMA, ultima)
  else void apagarChave(CH_ULTIMA)
}

/* ---------- Abertura do app ---------- */

let iniciado: Promise<void> | null = null

/** Lê o índice; na primeira vez com a versão nova, migra a ficha única antiga (MN-05). */
export function iniciarFichas() {
  iniciado ??= (async () => {
    let lista = await lerJson<ResumoFicha[]>(CH_INDICE)
    let ultima = await lerJson<string>(CH_ULTIMA)
    if (!Array.isArray(lista)) {
      lista = []
      ultima = null
      const antiga = await lerJson<{ state?: { character?: Character | null } }>(CH_ANTIGA)
      const c = antiga?.state?.character
      if (c && typeof c.id === 'string') {
        await gravarJson(chFicha(c.id), c)
        await migrarMidiasSemFicha(c.id)
        lista = [resumoDe(c)]
        ultima = c.id
        await gravarJson(CH_INDICE, lista)
        await gravarJson(CH_ULTIMA, ultima)
      }
      await apagarChave(CH_ANTIGA)
    }
    const validos = lista.filter((r) => r && typeof r.id === 'string' && typeof r.nome === 'string')
    useFichas.setState({
      carregado: true,
      lista: ordenar(validos),
      ultima: validos.some((r) => r.id === ultima) ? ultima : null,
    })
  })()
  return iniciado
}

/* ---------- Gravação automática da ficha aberta ---------- */

let pendente: Character | null = null
let timer: ReturnType<typeof setTimeout> | undefined

function gravarPendente() {
  clearTimeout(timer)
  const c = pendente
  pendente = null
  if (!c) return
  void gravarJson(chFicha(c.id), c)
  const { lista } = useFichas.getState()
  const atual = lista.find((r) => r.id === c.id)
  if (atual && (atual.nome !== c.nome || atual.classe !== c.classe || atual.nex !== c.nex))
    definirLista(lista.map((r) => (r.id === c.id ? resumoDe(c, r) : r)))
}

useCharacterStore.subscribe((s, antes) => {
  if (!s.character || s.character === antes.character) return
  // Trocar de ficha não é uma edição: a ficha recém-aberta já está gravada.
  if (antes.character?.id !== s.character.id) return
  pendente = s.character
  clearTimeout(timer)
  timer = setTimeout(gravarPendente, 250)
})

// Garante a gravação ao sair do app ou mandá-lo para o segundo plano.
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', gravarPendente)
  document.addEventListener('visibilitychange', () => document.visibilityState === 'hidden' && gravarPendente())
}

/* ---------- Operações ---------- */

export const carregarFicha = (id: string) => lerJson<Character>(chFicha(id))

/** Abre uma ficha (Continuar, Selecionar, Criar, Importar) e a marca como a última usada (MN-02). */
export async function abrirFicha(id: string): Promise<boolean> {
  gravarPendente()
  const c = await carregarFicha(id)
  const { lista } = useFichas.getState()
  if (!c) {
    definirLista(lista.filter((r) => r.id !== id), useFichas.getState().ultima === id ? null : undefined)
    return false
  }
  definirFichaDasMidias(c.id)
  void carregarRetratoUrl()
  useCharacterStore.getState().setCharacter(c)
  const r = lista.find((x) => x.id === id)
  definirLista([...lista.filter((x) => x.id !== id), resumoDe(c, { criadaEm: r?.criadaEm, ultimaAbertura: agora() })], id)
  return true
}

/** Volta aos menus (a ficha continua guardada). */
export function fecharFicha() {
  gravarPendente()
  useCharacterStore.getState().setCharacter(null)
  definirFichaDasMidias(null)
}

/** Guarda uma ficha nova, sempre com id novo (MN-03), e a abre. O retrato (onboarding) vai junto. */
export async function criarFicha(base: Character, retrato?: Blob | null): Promise<string> {
  const c: Character = { ...base, id: crypto.randomUUID(), criadoEm: agora(), atualizadoEm: agora() }
  await gravarJson(chFicha(c.id), c)
  if (retrato) {
    try {
      await salvarRetratoDaFicha(c.id, retrato)
    } catch {
      // Sem espaço/sem IndexedDB: a ficha abre sem o retrato.
    }
  }
  useFichas.setState((s) => ({ novas: [...s.novas, c.id] }))
  definirLista([...useFichas.getState().lista, resumoDe(c)])
  await abrirFicha(c.id)
  return c.id
}

/** Cópia com "(cópia)" no nome, id novo e cópia das mídias. Aparece no topo da grade. */
export async function duplicarFicha(id: string) {
  gravarPendente()
  const c = await carregarFicha(id)
  if (!c) return
  const copia: Character = { ...c, id: crypto.randomUUID(), nome: `${c.nome} (cópia)`, criadoEm: agora(), atualizadoEm: agora() }
  await gravarJson(chFicha(copia.id), copia)
  await copiarMidiasDaFicha(id, copia.id)
  useFichas.setState((s) => ({ novas: [...s.novas, copia.id] }))
  definirLista([...useFichas.getState().lista, resumoDe(copia)])
}

/** Apaga a ficha e só as mídias dela (MN-04). */
export async function apagarFicha(id: string) {
  if (useCharacterStore.getState().character?.id === id) {
    pendente = null
    fecharFicha()
  }
  await apagarChave(chFicha(id))
  await apagarMidiasDaFicha(id)
  const lista = useFichas.getState().lista.filter((r) => r.id !== id)
  const ultima = useFichas.getState().ultima
  definirLista(lista, ultima === id ? null : ultima)
}

export async function exportarFicha(id: string) {
  gravarPendente()
  const c = await carregarFicha(id)
  if (c) downloadCharacterJson(c)
}

/* ---------- Backup (Opções) ---------- */

const FORMATO_BACKUP = 'menu-op-backup'

/** Um arquivo com todas as fichas. Mídias ficam de fora (D-06). */
export async function exportarBackup() {
  gravarPendente()
  const fichas: Character[] = []
  for (const r of useFichas.getState().lista) {
    const c = await carregarFicha(r.id)
    if (c) fichas.push(c)
  }
  const blob = new Blob([JSON.stringify({ formato: FORMATO_BACKUP, versao: 1, exportadoEm: agora(), fichas }, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `menu-op-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  URL.revokeObjectURL(url)
  return fichas.length
}

export interface BackupLido {
  fichas: Character[]
  /** Fichas do arquivo com id que já existe no aparelho. */
  repetidas: Character[]
}

/** Lê e valida o arquivo de backup (cada ficha passa pela mesma validação do Importar JSON). */
export function lerBackup(texto: string): BackupLido {
  let dados: unknown
  try {
    dados = JSON.parse(texto)
  } catch {
    throw new CharacterImportError('O arquivo não é um JSON válido.')
  }
  const lista = (dados as { formato?: unknown; fichas?: unknown })?.fichas
  if ((dados as { formato?: unknown })?.formato !== FORMATO_BACKUP || !Array.isArray(lista))
    throw new CharacterImportError('Este arquivo não é um backup do Menu OP.')
  const fichas = lista.flatMap((f) => {
    try {
      return [parseCharacterJson(JSON.stringify(f))]
    } catch {
      return []
    }
  })
  if (!fichas.length) throw new CharacterImportError('O backup não tem nenhuma ficha válida.')
  const ids = new Set(useFichas.getState().lista.map((r) => r.id))
  return { fichas, repetidas: fichas.filter((f) => ids.has(f.id)) }
}

/** Adiciona as fichas do backup sem apagar nenhuma; repetidas substituem ou viram cópias. */
export async function aplicarBackup({ fichas }: BackupLido, repetidas: 'substituir' | 'copia') {
  gravarPendente()
  let lista = useFichas.getState().lista
  const ids = new Set(lista.map((r) => r.id))
  for (const f of fichas) {
    const c = ids.has(f.id) && repetidas === 'copia' ? { ...f, id: crypto.randomUUID() } : f
    await gravarJson(chFicha(c.id), c)
    const antes = lista.find((r) => r.id === c.id)
    lista = [...lista.filter((r) => r.id !== c.id), resumoDe(c, { criadaEm: antes?.criadaEm, ultimaAbertura: antes?.ultimaAbertura ?? c.atualizadoEm })]
    // Ficha aberta substituída pelo backup: a tela passa a mostrar a versão do arquivo.
    if (useCharacterStore.getState().character?.id === c.id) useCharacterStore.getState().setCharacter(c)
  }
  definirLista(lista)
  return fichas.length
}

/** Opções → Apagar dados: todas as fichas e mídias do aparelho. */
export async function apagarTudo() {
  pendente = null
  fecharFicha()
  for (const r of useFichas.getState().lista) await apagarChave(chFicha(r.id))
  await apagarTodasMidias()
  useFichas.setState({ novas: [] })
  definirLista([], null)
}

/** "hoje", "ontem" ou "em 02/12" (Selecionar ficha). */
export function quandoAberta(iso: string) {
  const d = new Date(iso)
  const hoje = new Date()
  const dia = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const dif = Math.round((dia(hoje) - dia(d)) / 86400000)
  if (dif <= 0) return 'hoje'
  if (dif === 1) return 'ontem'
  return `em ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
}
