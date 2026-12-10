import { useEffect, useState } from 'react'
import { carregarUrl, midiaEmCache } from '@/lib/midiaStorage'

/**
 * URL de uma mídia do IndexedDB (ou `null` enquanto carrega / se não existir).
 * Usa o cache de URLs: uma foto já vista aparece na hora quando a tela volta.
 */
export function useMidia(chave: string | undefined) {
  const [carregada, setCarregada] = useState<{ chave: string; url: string } | null>(null)

  useEffect(() => {
    if (!chave || midiaEmCache(chave) !== undefined) return
    let vivo = true
    void carregarUrl(chave).then((m) => {
      if (vivo && m) setCarregada({ chave, url: m.url })
    })
    return () => {
      vivo = false
    }
  }, [chave])

  if (!chave) return null
  const emCache = midiaEmCache(chave)
  if (emCache !== undefined) return emCache?.url ?? null
  return carregada?.chave === chave ? carregada.url : null
}
