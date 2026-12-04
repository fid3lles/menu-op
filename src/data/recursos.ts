import type { RecursoKey } from '@/types/character'

/** Ordem do rodapé: SAN · PV · PE (PV no meio). */
export const RECURSOS: { key: RecursoKey; sigla: string; nome: string }[] = [
  { key: 'san', sigla: 'SAN', nome: 'Sanidade' },
  { key: 'pv', sigla: 'PV', nome: 'Pontos de Vida' },
  { key: 'pe', sigla: 'PE', nome: 'Pontos de Esforço' },
]
