/**
 * Mídias guardadas no aparelho (IndexedDB — localStorage não comporta imagens e vídeos):
 * o Retrato (D-06) e as fotos dos itens do Inventário (IN-07). Nada disso vai no JSON exportado.
 */
const DB_NOME = 'menu-op'
const STORE = 'midia'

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

export async function carregarMidia(chave: string): Promise<Blob | null> {
  try {
    const blob = await transacao<unknown>('readonly', (s) => s.get(chave))
    return blob instanceof Blob ? blob : null
  } catch {
    return null
  }
}

export function salvarMidia(chave: string, arquivo: Blob) {
  return transacao('readwrite', (s) => s.put(arquivo, chave))
}

export async function apagarMidia(chave: string) {
  trocarCache(chave, undefined)
  try {
    await transacao('readwrite', (s) => s.delete(chave))
  } catch {
    // nada salvo
  }
}

/** Apaga todas as mídias do aparelho (ao apagar a ficha). */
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
export const midiaEmCache = (chave: string): MidiaUrl | null | undefined => cache.get(chave)

/** Carrega a mídia (uma vez) e devolve a URL do cache. */
export function carregarUrl(chave: string): Promise<MidiaUrl | null> {
  if (cache.has(chave)) return Promise.resolve(cache.get(chave) ?? null)
  let p = carregando.get(chave)
  if (!p) {
    p = carregarMidia(chave).then((blob) => {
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
  trocarCache(chave, m)
  return m
}
