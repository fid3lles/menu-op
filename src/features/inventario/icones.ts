import type { ItemInventario } from '@/types/itens'

/** Ícones dos tipos de item, desenhados para o app (do design system, viewBox 0 0 24 24, traço). */
const ICONES: Record<string, string> = {
  corpo_a_corpo: '<path d="M14.5 3.5h6v6L10 20l-6-6Z"/><path d="M8 10l6 6M3.5 16.5l4 4"/>',
  fogo: '<path d="M3 7.5h17v4H11l-1.2 2.2H7.5L6.3 20H3.2l1.3-8.5H3Z"/><path d="M8.5 11.5v2.2M20 7.5V6"/>',
  disparo: '<path d="M6 3c6 3 9 8 9 15"/><path d="M6 3 6 21c0 0 9-3 9-3"/><path d="M3 12h17M17 9.5 20 12l-3 2.5"/>',
  protecao: '<path d="M12 3 20 6v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6Z"/><path d="M12 7v10"/>',
  municao:
    '<path d="M6 21V10c0-3 1.5-6 3-7 1.5 1 3 4 3 7v11Z"/><path d="M12 21V12c0-2.5 1.2-5 2.6-6 1.4 1 2.4 3.5 2.4 6v9Z"/><path d="M6 17h6M12 17h5"/>',
  acessorio: '<rect x="3" y="8" width="18" height="12" rx="1.5"/><path d="M9 8V5.5h6V8M3 13h18M11 12v2.5h2V12"/>',
  explosivo: '<circle cx="11" cy="14" r="6.5"/><path d="M13 7.8V5h3v3"/><path d="M16 5l3-2M8 13.5h6"/>',
  operacional: '<path d="M8 3h8l-1 6H9Z"/><path d="M9 9h6v12H9Z"/><path d="M12 13v3"/>',
  paranormal:
    '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/><path d="M12 2v2M12 20v2"/>',
  amaldicoado: '<circle cx="12" cy="12" r="8.5"/><path d="M12 4.5 18.5 16H5.5Z"/><circle cx="12" cy="12.6" r="1.6"/>',
}

/** Maleta do estado vazio dos Detalhes. */
export const ICONE_MALETA = '<rect x="3" y="8" width="18" height="12" rx="1.5"/><path d="M9 8V5.5h6V8M3 13h18"/>'

export function iconeDe(item: Pick<ItemInventario, 'grupo' | 'arma'>) {
  const chave = item.grupo === 'arma' ? (item.arma?.tipo ?? 'corpo_a_corpo') : item.grupo
  return ICONES[chave] ?? ICONES.acessorio
}
