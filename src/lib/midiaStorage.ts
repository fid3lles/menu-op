/**
 * Mídias guardadas no aparelho (IndexedDB — localStorage não comporta imagens e vídeos):
 * o Retrato (D-06) e as fotos dos itens do Inventário (IN-07). Nada disso vai no JSON exportado.
 *
 * Várias fichas (MN-01/MN-04): cada mídia fica sob o id da ficha, `f:<idFicha>:<chave>`. As telas
 * continuam usando a chave curta (`retrato`, `item:<id>:<data>`); o prefixo da ficha aberta entra
 * aqui, sozinho. Assim apagar/duplicar uma ficha mexe só nas mídias dela.
 */
const DB_NOME = 'menu-op'
const STORE = 'midia'

let fichaAtual: string | null = null

/** Ficha cujas mídias as telas estão lendo e gravando (a ficha aberta). */
export function definirFichaDasMidias(id: string | null) {
  fichaAtual = id
}

const prefixo = (idFicha: string) => `f:${idFicha}:`
/** Chave completa no IndexedDB para a chave curta da ficha aberta. */
const k = (chave: string) => (fichaAtual ? prefixo(fichaAtual) + chave : chave)

function abrir(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NOME, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE)
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

async function transacao<T>(modo: IDBTransactionMode, fazer: (s: IDBObjectStore) => IDBRequest<T>) {
  const db = await abrir()
  try {
    return await new Promise<T>((resolve, reject) => {
      const req = fazer(db.transaction(STORE, modo).objectStore(STORE))
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  } finally {
    db.close()
  }
}

async function lerBlob(chaveCompleta: string): Promise<Blob | null> {
  try {
    const blob = await transacao<unknown>('readonly', (s) => s.get(chaveCompleta))
    return blob instanceof Blob ? blob : null
  } catch {
    return null
  }
}

export const carregarMidia = (chave: string) => lerBlob(k(chave))

export function salvarMidia(chave: string, arquivo: Blob) {
  return transacao('readwrite', (s) => s.put(arquivo, k(chave)))
}

export async function apagarMidia(chave: string) {
  const completa = k(chave)
  trocarCache(completa, undefined)
  try {
    await transacao('readwrite', (s) => s.delete(completa))
  } catch {
    // nada salvo
  }
}

async function listarChaves(): Promise<string[]> {
  try {
    const chaves = await transacao<IDBValidKey[]>('readonly', (s) => s.getAllKeys())
    return chaves.filter((c): c is string => typeof c === 'string')
  } catch {
    return []
  }
}

/** Apaga as mídias de uma ficha (retrato e fotos de itens), sem mexer nas outras (MN-04). */
export async function apagarMidiasDaFicha(idFicha: string) {
  const p = prefixo(idFicha)
  for (const chave of await listarChaves()) {
    if (!chave.startsWith(p)) continue
    trocarCache(chave, undefined)
    try {
      await transacao('readwrite', (s) => s.delete(chave))
    } catch {
      // segue com as outras
    }
  }
}

/** Copia as mídias de uma ficha para outra (Duplicar). */
export async function copiarMidiasDaFicha(de: string, para: string) {
  const p = prefixo(de)
  for (const chave of await listarChaves()) {
    if (!chave.startsWith(p)) continue
    const blob = await lerBlob(chave)
    if (blob) await transacao('readwrite', (s) => s.put(blob, prefixo(para) + chave.slice(p.length)))
  }
}

/**
 * Migração (MN-05): mídias gravadas antes de existirem várias fichas não têm o prefixo `f:`.
 * Elas passam a ser da ficha migrada.
 */
export async function migrarMidiasSemFicha(idFicha: string) {
  for (const chave of await listarChaves()) {
    if (chave.startsWith('f:')) continue
    const blob = await lerBlob(chave)
    if (blob) await transacao('readwrite', (s) => s.put(blob, prefixo(idFicha) + chave))
    try {
      await transacao('readwrite', (s) => s.delete(chave))
    } catch {
      // fica a cópia nova
    }
  }
}

/** Retrato de qualquer ficha (cards de Selecionar ficha), pelo mesmo cache das telas. */
/** Grava uma mídia direto numa ficha (ex.: o retrato escolhido no onboarding, antes de a ficha abrir). */
export const salvarMidiaDaFicha = (idFicha: string, chave: string, arquivo: Blob) =>
  transacao('readwrite', (s) => s.put(arquivo, prefixo(idFicha) + chave))

export const carregarUrlDaFicha = (idFicha: string, chave: string) => carregarUrlCompleta(prefixo(idFicha) + chave)
export const midiaDaFichaEmCache = (idFicha: string, chave: string) => cache.get(prefixo(idFicha) + chave)

/** Apaga todas as mídias do aparelho (Opções → Apagar dados). */
export async function apagarTodasMidias() {
  for (const m of cache.values()) if (m) URL.revokeObjectURL(m.url)
  cache.clear()
  try {
    await transacao('readwrite', (s) => s.clear())
  } catch {
    // nada salvo
  }
}

/* ---------- Cache de URLs ----------
   Cada mídia vira uma URL (blob:) uma vez só e fica guardada enquanto o app está aberto.
   Assim, ao voltar para uma tela (ex.: da Inventário para a Ficha), a imagem aparece na hora,
   sem esperar o IndexedDB de novo. Os componentes não revogam essas URLs: o cache cuida disso. */

export interface MidiaUrl {
  url: string
  video: boolean
}

/** `undefined` = ainda não carregada; `null` = não existe mídia com essa chave. */
const cache = new Map<string, MidiaUrl | null>()
const carregando = new Map<string, Promise<MidiaUrl | null>>()

const paraUrl = (blob: Blob): MidiaUrl => ({ url: URL.createObjectURL(blob), video: blob.type.startsWith('video') })

function trocarCache(chave: string, nova: MidiaUrl | null | undefined) {
  const antiga = cache.get(chave)
  if (antiga && antiga.url !== nova?.url) URL.revokeObjectURL(antiga.url)
  carregando.delete(chave)
  if (nova === undefined) cache.delete(chave)
  else cache.set(chave, nova)
}

/** Leitura síncrona do cache (para o primeiro render). */
export const midiaEmCache = (chave: string): MidiaUrl | null | undefined => cache.get(k(chave))

/** Carrega a mídia (uma vez) e devolve a URL do cache. */
export const carregarUrl = (chave: string) => carregarUrlCompleta(k(chave))

function carregarUrlCompleta(chave: string): Promise<MidiaUrl | null> {
  if (cache.has(chave)) return Promise.resolve(cache.get(chave) ?? null)
  let p = carregando.get(chave)
  if (!p) {
    p = lerBlob(chave).then((blob) => {
      const m = blob ? paraUrl(blob) : null
      // Se nesse meio tempo a mídia foi trocada/apagada, vale a versão nova.
      if (carregando.get(chave) === p) trocarCache(chave, m)
      else if (m) URL.revokeObjectURL(m.url)
      return cache.get(chave) ?? null
    })
    carregando.set(chave, p)
  }
  return p
}

/** Coloca no cache uma mídia recém-escolhida (antes mesmo de terminar de salvar). */
export function guardarEmCache(chave: string, arquivo: Blob): MidiaUrl {
  const m = paraUrl(arquivo)
  trocarCache(k(chave), m)
  return m
}
