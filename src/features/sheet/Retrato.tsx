import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { MidiaUrl } from '@/lib/midiaStorage'
import { carregarRetratoUrl, guardarRetratoEmCache, retratoEmCache, salvarRetrato } from '@/lib/retratoStorage'
import { MOLDURA_RETRATO } from './arte'

/** Foto ou vídeo 3×4 com moldura de runas. A mídia fica guardada no aparelho (IndexedDB). */
export function Retrato() {
  const input = useRef<HTMLInputElement>(null)
  // A URL vem do cache: ao voltar para a Ficha, o retrato aparece no primeiro render.
  const [midia, setMidia] = useState<MidiaUrl | null>(() => retratoEmCache() ?? null)

  useEffect(() => {
    if (retratoEmCache() !== undefined) return
    let vivo = true
    void carregarRetratoUrl().then((m) => {
      if (vivo && m) setMidia(m)
    })
    return () => {
      vivo = false
    }
  }, [])

  async function escolher(arquivo: File | undefined) {
    if (!arquivo) return
    setMidia(guardarRetratoEmCache(arquivo))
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
