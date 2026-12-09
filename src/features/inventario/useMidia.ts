import { useEffect, useState } from 'react'
import { carregarMidia } from '@/lib/midiaStorage'

/** URL temporária de uma mídia do IndexedDB (ou `null` enquanto carrega / se não existir). */
export function useMidia(chave: string | undefined) {
  const [midia, setMidia] = useState<{ chave: string; url: string } | null>(null)

  useEffect(() => {
    if (!chave) return
    let url: string | null = null
    let vivo = true
    void carregarMidia(chave).then((blob) => {
      if (!blob || !vivo) return
      url = URL.createObjectURL(blob)
      setMidia({ chave, url })
    })
    return () => {
      vivo = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [chave])

  return chave && midia?.chave === chave ? midia.url : null
}
