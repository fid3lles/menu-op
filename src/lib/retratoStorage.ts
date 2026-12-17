import { apagarMidia, carregarUrl, guardarEmCache, midiaEmCache, salvarMidia } from './midiaStorage'

/** Foto/vídeo do Retrato (D-06), da ficha aberta (o prefixo da ficha entra em midiaStorage). */
const CHAVE = 'retrato'

export const salvarRetrato = (arquivo: Blob) => salvarMidia(CHAVE, arquivo)
export const apagarRetrato = () => apagarMidia(CHAVE)
/** URL do retrato já carregada (síncrono), `undefined` se ainda não carregou. */
export const retratoEmCache = () => midiaEmCache(CHAVE)
/** Carrega o retrato do aparelho uma vez e guarda a URL em cache. */
export const carregarRetratoUrl = () => carregarUrl(CHAVE)
export const guardarRetratoEmCache = (arquivo: Blob) => guardarEmCache(CHAVE, arquivo)
