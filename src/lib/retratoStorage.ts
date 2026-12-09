import { apagarMidia, carregarMidia, salvarMidia } from './midiaStorage'

/** Foto/vídeo do Retrato (D-06). Uma ficha por aparelho, então há um único registro. */
const CHAVE = 'retrato'

export const carregarRetrato = () => carregarMidia(CHAVE)
export const salvarRetrato = (arquivo: Blob) => salvarMidia(CHAVE, arquivo)
export const apagarRetrato = () => apagarMidia(CHAVE)
