import { ELEMENTOS } from '@/data/itens'
import type { ItemInventario } from '@/types/itens'
import { iconeDe } from './icones'
import { useMidia } from './useMidia'

interface Props {
  item: Pick<ItemInventario, 'grupo' | 'arma' | 'imagemId' | 'elemento'>
  /** Foto escolhida agora na edição (ainda não salva). */
  previa?: string | null
}

/** Imagem 64×64 dos Detalhes: foto do jogador (IndexedDB) ou o ícone do tipo. */
export function ImagemItem({ item, previa }: Props) {
  const foto = useMidia(previa === undefined ? item.imagemId : undefined)
  const url = previa ?? foto
  return (
    <div className="op-det-img" style={item.elemento ? { color: `var(${ELEMENTOS[item.elemento]})` } : undefined}>
      {url ? (
        <img src={url} alt="" />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: iconeDe(item) }} />
      )}
    </div>
  )
}
