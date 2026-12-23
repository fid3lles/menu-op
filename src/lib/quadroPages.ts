/**
 * Só na versão do GitHub Pages (`vite build --mode pages`): o app roda dentro de um quadro de
 * 956×412 (um celular em paisagem), para quem abre no computador ver o layout do jeito certo.
 *
 * A página de fora só desenha o quadro e carrega a mesma URL num iframe; lá dentro (window ≠ top)
 * o app abre normalmente, com 956×412 como viewport de verdade (vh, media queries, tela cheia,
 * dice tray, tudo vê esse tamanho). Se a janela for menor, o quadro é reduzido para caber.
 * O iframe é da mesma origem, então as fichas salvas (localStorage e IndexedDB) são as mesmas.
 */
export const LARGURA_QUADRO = 956
export const ALTURA_QUADRO = 412

/** Desenha o quadro e devolve `true` se esta é a página de fora (aí o app não deve montar aqui). */
export function montarQuadroPages(): boolean {
  if (import.meta.env.MODE !== 'pages' || window.self !== window.top) return false

  document.documentElement.style.cssText = 'height:100%;background:#050506'
  document.body.style.cssText = 'margin:0;height:100%;overflow:hidden;background:#050506'
  document.getElementById('root')?.remove()

  const quadro = document.createElement('iframe')
  quadro.src = location.href
  quadro.title = 'Menu OP'
  quadro.allow = 'fullscreen; screen-wake-lock'
  quadro.style.cssText = [
    'box-sizing:content-box',
    'position:fixed',
    'left:50%',
    'top:50%',
    `width:${LARGURA_QUADRO}px`,
    `height:${ALTURA_QUADRO}px`,
    'border:1px solid #2a2a2e',
    'border-radius:14px',
    'background:#0a0a0b',
    'box-shadow:0 20px 60px rgba(0,0,0,.6)',
    'transform-origin:center',
  ].join(';')
  document.body.appendChild(quadro)

  // Janela menor que o quadro: reduz para caber (o app lá dentro continua vendo 956×412).
  const ajustar = () => {
    const escala = Math.min(1, (innerWidth - 16) / (LARGURA_QUADRO + 2), (innerHeight - 16) / (ALTURA_QUADRO + 2))
    quadro.style.transform = `translate(-50%, -50%) scale(${Math.max(0.1, escala)})`
  }
  ajustar()
  addEventListener('resize', ajustar)
  quadro.addEventListener('load', () => quadro.focus())
  return true
}
