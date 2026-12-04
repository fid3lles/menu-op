/**
 * Foto/vídeo do Retrato guardado no aparelho (IndexedDB — localStorage não comporta mídia).
 * Uma ficha por aparelho, então há um único registro.
 */
const DB_NOME = 'menu-op'
const STORE = 'midia'
const CHAVE = 'retrato'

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

export async function carregarRetrato(): Promise<Blob | null> {
  try {
    const blob = await transacao<unknown>('readonly', (s) => s.get(CHAVE))
    return blob instanceof Blob ? blob : null
  } catch {
    return null
  }
}

export function salvarRetrato(arquivo: Blob) {
  return transacao('readwrite', (s) => s.put(arquivo, CHAVE))
}

export async function apagarRetrato() {
  try {
    await transacao('readwrite', (s) => s.delete(CHAVE))
  } catch {
    // nada salvo
  }
}
