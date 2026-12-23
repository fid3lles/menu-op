import { apagarMidia, carregarUrl, guardarEmCache, midiaEmCache, salvarMidia, salvarMidiaDaFicha } from './midiaStorage'

/** Foto/vídeo do Retrato (D-06), da ficha aberta (o prefixo da ficha entra em midiaStorage). */
const CHAVE = 'retrato'

export const salvarRetrato = (arquivo: Blob) => salvarMidia(CHAVE, arquivo)
/** Retrato de uma ficha que ainda não está aberta (criação pelo onboarding). */
export const salvarRetratoDaFicha = (idFicha: string, arquivo: Blob) => salvarMidiaDaFicha(idFicha, CHAVE, arquivo)
export const apagarRetrato = () => apagarMidia(CHAVE)
/** URL do retrato já carregada (síncrono), `undefined` se ainda não carregou. */
export const retratoEmCache = () => midiaEmCache(CHAVE)
/** Carrega o retrato do aparelho uma vez e guarda a URL em cache. */
export const carregarRetratoUrl = () => carregarUrl(CHAVE)
export const guardarRetratoEmCache = (arquivo: Blob) => guardarEmCache(CHAVE, arquivo)

/**
 * Carrega o retrato da ficha aberta e já o decodifica (foto) ou carrega o primeiro quadro (vídeo),
 * para ele aparecer pronto quando a ficha abrir. Resolve com `false` se a ficha não tem retrato.
 */
export async function prepararRetrato(): Promise<boolean> {
  const m = await carregarRetratoUrl()
  if (!m) return false
  try {
    if (m.video) {
      await new Promise<void>((pronto) => {
        const v = document.createElement('video')
        v.muted = true
        v.preload = 'auto'
        const fim = () => pronto()
        v.addEventListener('loadeddata', fim, { once: true })
        v.addEventListener('error', fim, { once: true })
        setTimeout(fim, 4000)
        v.src = m.url
      })
    } else {
      const img = new Image()
      img.src = m.url
      await img.decode()
    }
  } catch {
    // Mídia que não decodifica: a ficha mostra como der.
  }
  return true
}
