import { Haptics, ImpactStyle } from '@capacitor/haptics'
import { useOpcoes } from '@/store/opcoesStore'
import { ehNativo } from './plataforma'

/** Vibração curta quando os dados param (Opções → Vibração; só no app nativo). */
export function vibrarDados() {
  if (!ehNativo || !useOpcoes.getState().vibracao) return
  void Haptics.impact({ style: ImpactStyle.Medium }).catch(() => {})
}
