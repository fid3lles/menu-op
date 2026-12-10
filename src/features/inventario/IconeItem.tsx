import type { ItemInventario } from '@/types/itens'
import { iconeDe } from './icones'

/** Ícone do tipo do item (lista e detalhes). Preenchido ou em traço, conforme o desenho. */
export function IconeItem({ item }: { item: Pick<ItemInventario, 'grupo' | 'arma'> }) {
  const ic = iconeDe(item)
  return (
    <svg
      className={`ic-tipo ${ic.modo}`}
      viewBox={ic.viewBox}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: ic.svg }}
    />
  )
}
