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
  try {
    await transacao('readwrite', (s) => s.delete(chave))
  } catch {
    // nada salvo
  }
}

/** Apaga todas as mídias do aparelho (ao apagar a ficha). */
export async function apagarTodasMidias() {
  try {
    await transacao('readwrite', (s) => s.clear())
  } catch {
    // nada salvo
  }
}
