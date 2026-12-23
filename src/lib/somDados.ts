import { useOpcoes } from '@/store/opcoesStore'

/**
 * Som dos dados (Opções → "Som dos dados"), sintetizado com Web Audio: sem arquivos de áudio.
 * Cada batida é um estalo curto de ruído filtrado (mais grave na mesa de feltro, mais agudo e com um
 * "tic" de resina entre dados), com volume pela velocidade do impacto vinda da física.
 */

export type Superficie = 'mesa' | 'parede' | 'dado'

let ctx: AudioContext | null = null
let ruido: AudioBuffer | null = null
let mestre: GainNode | null = null
/** Batidas tocadas nos últimos instantes: evita uma avalanche de sons no mesmo quadro. */
let ultimas: number[] = []

const ligado = () => useOpcoes.getState().som

function audio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    try {
      ctx = new Ctor()
    } catch {
      return null
    }
    mestre = ctx.createGain()
    mestre.gain.value = 0.9
    // Compressor leve: muitas batidas juntas não estouram.
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 6
    mestre.connect(comp).connect(ctx.destination)
    const n = Math.floor(ctx.sampleRate * 0.25)
    ruido = ctx.createBuffer(1, n, ctx.sampleRate)
    const d = ruido.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** Prepara o áudio dentro de um toque do usuário (o navegador só libera som após um gesto). */
export function liberarSom() {
  if (ligado()) audio()
}

const AJUSTE: Record<Superficie, { freq: number; q: number; dur: number; vol: number; tic: number }> = {
  mesa: { freq: 1100, q: 1.1, dur: 0.05, vol: 0.55, tic: 0 },
  parede: { freq: 1600, q: 1.4, dur: 0.045, vol: 0.5, tic: 0.15 },
  dado: { freq: 3200, q: 2.2, dur: 0.03, vol: 0.45, tic: 0.6 },
}

/** Uma batida. `forca` de 0 a 1; `quando` em segundos a partir de agora. */
export function tocarBatida(forca: number, superficie: Superficie, quando = 0) {
  if (!ligado() || forca <= 0.02) return
  const a = audio()
  if (!a || !ruido || !mestre) return
  const agora = a.currentTime
  // Só as batidas da física (na hora) são limitadas; o chocalho já vem espaçado.
  if (quando === 0) {
    ultimas = ultimas.filter((t) => agora - t < 0.06)
    if (ultimas.length >= 4) return
    ultimas.push(agora)
  }

  const aj = AJUSTE[superficie]
  const t0 = agora + quando
  const vol = Math.min(1, forca) ** 1.3 * aj.vol
  const variacao = 0.85 + Math.random() * 0.3

  // Estalo: ruído passando por um passa-banda, com ataque instantâneo e queda rápida.
  const fonte = a.createBufferSource()
  fonte.buffer = ruido
  fonte.playbackRate.value = variacao
  const filtro = a.createBiquadFilter()
  filtro.type = 'bandpass'
  filtro.frequency.value = aj.freq * variacao
  filtro.Q.value = aj.q
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.002)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + aj.dur * (0.7 + forca * 0.8))
  fonte.connect(filtro).connect(g).connect(mestre)
  fonte.start(t0, Math.random() * 0.15)
  fonte.stop(t0 + 0.15)

  // "Tic" agudo de resina (dado contra dado, e um pouco na parede).
  if (aj.tic > 0) {
    const osc = a.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = (2400 + Math.random() * 1800) * variacao
    const go = a.createGain()
    go.gain.setValueAtTime(0.0001, t0)
    go.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * aj.tic * 0.5), t0 + 0.001)
    go.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.035)
    osc.connect(go).connect(mestre)
    osc.start(t0)
    osc.stop(t0 + 0.05)
  }
}

/** Impacto vindo da física: velocidade ao longo da normal (unidades da cena) → batida. */
export function tocarImpacto(velocidade: number, superficie: Superficie) {
  const forca = (velocidade - 0.6) / 9
  if (forca > 0) tocarBatida(forca, superficie)
}

/**
 * Chocalhar rápido para quando não há física para ouvir (animação pulada, movimento reduzido ou
 * sem 3D): algumas batidas em ~0,4 s, mais para mais dados.
 */
export function tocarChocalho(qtdDados: number) {
  if (!ligado()) return
  const n = Math.min(10, 3 + qtdDados * 2)
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 0.38 + Math.random() * 0.03
    const forca = 0.75 - (i / n) * 0.55
    tocarBatida(forca, i % 3 === 1 && qtdDados > 1 ? 'dado' : 'mesa', t)
  }
}
