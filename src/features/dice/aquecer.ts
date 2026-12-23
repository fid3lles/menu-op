/**
 * Aquece o dice tray antes da primeira rolagem: baixa a cena 3D (three.js + física), carrega a fonte
 * dos números, desenha as texturas de todos os dados (ficam em cache) e compila os shaders numa cena
 * escondida, que é destruída logo depois. Feito uma vez por sessão; erros (sem WebGL) são ignorados,
 * o tray já tem o sorteio simples de reserva.
 */
let aquecido: Promise<void> | null = null

export function aquecerDados(): Promise<void> {
  aquecido ??= aquecer().catch(() => {})
  return aquecido
}

async function aquecer() {
  const { CenaDados } = await import('./cena/CenaDados')
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;left:0;top:0;width:320px;height:240px;opacity:0;pointer-events:none;z-index:-1'
  document.body.appendChild(canvas)
  let cena: InstanceType<typeof CenaDados> | null = null
  try {
    cena = new CenaDados(canvas)
    cena.silenciosa = true
    cena.redimensionar(320, 240)
    // Os dois temas (teste e dano) com todos os tipos de dado: texturas e materiais prontos.
    for (const tema of ['teste', 'dano'] as const) {
      const fim = cena.lancar([20, 12, 10, 8, 6, 4], tema)
      cena.pular()
      await fim
      await quadros(2)
    }
  } finally {
    cena?.destruir()
    canvas.remove()
  }
}

const quadros = (n: number) =>
  new Promise<void>((r) => {
    const passo = () => (--n <= 0 ? r() : requestAnimationFrame(passo))
    requestAnimationFrame(passo)
  })
