import { Capacitor, SystemBars } from '@capacitor/core'

/** true no app instalado (Capacitor, iOS ou Android); false no navegador (fase 1, MB-12). */
export const ehNativo = Capacitor.isNativePlatform()

/**
 * Tela cheia imersiva no app nativo (MB-04): esconde a barra de status e a de navegação /
 * indicador de início. Repete ao voltar do segundo plano, porque algumas versões do Android
 * mostram as barras de novo. No navegador não faz nada.
 */
export function iniciarTelaCheiaNativa() {
  if (!ehNativo) return
  // Marca a plataforma no <html> para ajustes de CSS só do app (ex.: `app-android`).
  document.documentElement.classList.add(`app-${Capacitor.getPlatform()}`)
  const esconder = () => void SystemBars.hide().catch(() => {})
  esconder()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') esconder()
  })
}

/**
 * iPhone em paisagem: o sistema informa a mesma área segura dos dois lados e a do indicador de
 * início embaixo. Marca no <html> de que lado está o recorte da câmera (a parte de cima do
 * aparelho) para o CSS reservar só esse lado (index.css, --area-*). Atualiza ao girar.
 */
export function iniciarAreasSegurasIos() {
  if (Capacitor.getPlatform() !== 'ios') return
  const raiz = document.documentElement
  raiz.classList.add('app-ios')
  const atualizar = () => {
    const legado = (window as Window & { orientation?: number }).orientation
    const angulo = screen.orientation?.angle ?? (legado != null ? (legado + 360) % 360 : 90)
    // 90°: aparelho girado para a esquerda (topo, com o recorte, à esquerda); 270°: à direita.
    raiz.classList.toggle('notch-esq', angulo === 90)
    raiz.classList.toggle('notch-dir', angulo === 270)
  }
  atualizar()
  screen.orientation?.addEventListener('change', atualizar)
  window.addEventListener('orientationchange', atualizar)
  window.addEventListener('resize', atualizar)
}
