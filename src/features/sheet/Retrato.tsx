import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { carregarRetrato, salvarRetrato } from '@/lib/retratoStorage'
import { MOLDURA_RETRATO } from './arte'

interface Midia {
  url: string
  video: boolean
}

/** Foto ou vídeo 3×4 com moldura de runas. A mídia fica guardada no aparelho (IndexedDB). */
export function Retrato() {
  const input = useRef<HTMLInputElement>(null)
  const [midia, setMidia] = useState<Midia | null>(null)

  useEffect(() => {
    let url: string | null = null
    let vivo = true
    void carregarRetrato().then((blob) => {
      if (!blob || !vivo) return
      url = URL.createObjectURL(blob)
      setMidia({ url, video: blob.type.startsWith('video') })
    })
    return () => {
      vivo = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  useEffect(() => () => {
    if (midia) URL.revokeObjectURL(midia.url)
  }, [midia])

  async function escolher(arquivo: File | undefined) {
    if (!arquivo) return
    setMidia({ url: URL.createObjectURL(arquivo), video: arquivo.type.startsWith('video') })
    try {
      await salvarRetrato(arquivo)
    } catch {
      // Sem espaço/sem IndexedDB: a mídia aparece nesta sessão, mas não fica salva.
    }
    if (input.current) input.current.value = ''
  }

  const teclado = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      input.current?.click()
    }
  }

  return (
    <label className="op-retrato" tabIndex={0} title="Escolher foto ou vídeo 3×4" onKeyDown={teclado}>
      {midia ? (
        midia.video ? (
          <video key={midia.url} src={midia.url} autoPlay muted loop playsInline aria-label="Retrato do agente" />
        ) : (
          <img src={midia.url} alt="Retrato do agente" />
        )
      ) : (
        <div className="vazio">
          Toque para
          <br />
          escolher
          <br />
          foto ou vídeo
          <br />
          3×4
        </div>
      )}
      <svg
        className="moldura"
        aria-hidden="true"
        viewBox="0 0 240 320"
        preserveAspectRatio="none"
        dangerouslySetInnerHTML={{ __html: MOLDURA_RETRATO }}
      />
      <input
        ref={input}
        type="file"
        accept="image/*,video/*"
        hidden
        onChange={(e) => void escolher(e.target.files?.[0])}
      />
    </label>
  )
}
