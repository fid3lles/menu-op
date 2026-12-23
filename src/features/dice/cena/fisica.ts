/**
 * Física do dice tray (cannon-es). Separada da renderização para poder ser testada sem tela.
 * O resultado de cada dado é a face que ficou virada para cima quando tudo parou (no d4, o vértice).
 */
import * as CANNON from 'cannon-es'
import { poliedro, type LadosFisicos } from './poliedros'

export interface LimitesBandeja {
  /** Metade da largura (eixo x) e da profundidade (eixo z) da área útil. */
  meiaLargura: number
  meiaProfundidade: number
  /** Centro em z (a câmera inclinada desloca a área visível). */
  centroZ: number
}

/**
 * A bandeja é um octógono: o retângulo da área útil com os quatro cantos cortados a 45°.
 * O corte (d·(2−√2)) deixa as diagonais e as laterais do mesmo tamanho, como num octógono regular,
 * e as bordas de cima e de baixo mais compridas, para aproveitar a tela deitada.
 */
export function chanfro(l: LimitesBandeja) {
  return Math.min(l.meiaLargura, l.meiaProfundidade) * (2 - Math.SQRT2)
}

/** Vértices do octógono no chão (x, z), em sentido horário visto de cima. */
export function verticesOctogono(l: LimitesBandeja): [number, number][] {
  const { meiaLargura: w, meiaProfundidade: d, centroZ: cz } = l
  const c = chanfro(l)
  return [
    [-w + c, cz - d],
    [w - c, cz - d],
    [w, cz - d + c],
    [w, cz + d - c],
    [w - c, cz + d],
    [-w + c, cz + d],
    [-w, cz + d - c],
    [-w, cz - d + c],
  ]
}

/** O ponto (x, z) está dentro do octógono, com uma folga das paredes? */
export function dentroDoOctogono(l: LimitesBandeja, x: number, z: number, folga = 0) {
  const ax = Math.abs(x)
  const az = Math.abs(z - l.centroZ)
  const w = l.meiaLargura - folga
  const d = l.meiaProfundidade - folga
  // Nas diagonais, a folga medida na perpendicular vale folga·√2 na soma |x| + |z|.
  return ax <= w && az <= d && ax + az <= l.meiaLargura + l.meiaProfundidade - chanfro(l) - folga * Math.SQRT2
}

/** Puxa o ponto em direção ao centro até ficar dentro do octógono (com folga). */
function paraDentro(l: LimitesBandeja, x: number, z: number, folga: number): [number, number] {
  let dz = z - l.centroZ
  for (let i = 0; i < 40 && !dentroDoOctogono(l, x, l.centroZ + dz, folga); i++) {
    x *= 0.9
    dz *= 0.9
  }
  return [x, l.centroZ + dz]
}

const GRAVIDADE = -60
const PASSO = 1 / 60
const VEL_PARADO = 0.18
const ROT_PARADO = 0.35
const PASSOS_PARADO = 12
const TEMPO_MAXIMO = 9 // segundos simulados
const TOLERANCIA_FACE = 0.92
const MAX_EMPURROES = 4

const formas = new Map<LadosFisicos, CANNON.ConvexPolyhedron>()
function forma(lados: LadosFisicos) {
  let f = formas.get(lados)
  if (!f) {
    const p = poliedro(lados)
    f = new CANNON.ConvexPolyhedron({
      vertices: p.vertices.map((v) => new CANNON.Vec3(...v)),
      faces: p.faces.map((x) => [...x]),
    })
    formas.set(lados, f)
  }
  return f
}

export interface DadoFisico {
  lados: LadosFisicos
  corpo: CANNON.Body
  empurroes: number
}

export class FisicaBandeja {
  readonly mundo: CANNON.World
  dados: DadoFisico[] = []
  private paredes: CANNON.Body[] = []
  private matDado = new CANNON.Material('dado')
  private matChao = new CANNON.Material('chao')
  private matParede = new CANNON.Material('parede')
  private passosParado = 0
  private tempo = 0
  terminou = false
  /** Batidas dos dados (velocidade do impacto e no quê), para o som. Mudo durante terminarJa. */
  aoImpacto: ((velocidade: number, superficie: 'mesa' | 'parede' | 'dado') => void) | null = null
  private mudo = false
  limites: LimitesBandeja = { meiaLargura: 8, meiaProfundidade: 5, centroZ: 0 }

  private rng: () => number

  constructor(rng: () => number = Math.random) {
    this.rng = rng
    this.mundo = new CANNON.World({ gravity: new CANNON.Vec3(0, GRAVIDADE, 0), allowSleep: true })
    this.mundo.broadphase = new CANNON.NaiveBroadphase()
    ;(this.mundo.solver as CANNON.GSSolver).iterations = 12
    this.mundo.addContactMaterial(new CANNON.ContactMaterial(this.matDado, this.matDado, { friction: 0.18, restitution: 0.3 }))
    this.mundo.addContactMaterial(new CANNON.ContactMaterial(this.matDado, this.matChao, { friction: 0.32, restitution: 0.38 }))
    this.mundo.addContactMaterial(new CANNON.ContactMaterial(this.matDado, this.matParede, { friction: 0.05, restitution: 0.55 }))

    const chao = new CANNON.Body({ mass: 0, material: this.matChao, shape: new CANNON.Plane() })
    chao.quaternion.setFromEuler(-Math.PI / 2, 0, 0)
    this.mundo.addBody(chao)
  }

  /** Recria as paredes invisíveis (altas, com teto) nos oito lados do octógono. */
  definirLimites(l: LimitesBandeja) {
    this.limites = l
    for (const p of this.paredes) this.mundo.removeBody(p)
    this.paredes = []
    const alt = 12
    const esp = 1
    const { meiaLargura: w, meiaProfundidade: d, centroZ: cz } = l
    const vs = verticesOctogono(l)
    vs.forEach(([ax, az], i) => {
      const [bx, bz] = vs[(i + 1) % vs.length]
      const comp = Math.hypot(bx - ax, bz - az)
      // Normal para fora (do centro da bandeja para a parede).
      let nx = (bz - az) / comp
      let nz = -(bx - ax) / comp
      const mx = (ax + bx) / 2
      const mz = (az + bz) / 2
      if (nx * mx + nz * (mz - cz) < 0) {
        nx = -nx
        nz = -nz
      }
      const b = new CANNON.Body({
        mass: 0,
        material: this.matParede,
        // Um pouco mais comprida que o lado, para as quinas não terem frestas.
        shape: new CANNON.Box(new CANNON.Vec3(comp / 2 + esp, alt / 2, esp)),
      })
      b.position.set(mx + nx * esp, alt / 2, mz + nz * esp)
      b.quaternion.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), Math.atan2(-(bz - az), bx - ax))
      this.mundo.addBody(b)
      this.paredes.push(b)
    })
    const teto = new CANNON.Body({ mass: 0, material: this.matParede, shape: new CANNON.Box(new CANNON.Vec3(w + 2 * esp, esp, d + 2 * esp)) })
    teto.position.set(0, alt + esp, cz)
    this.mundo.addBody(teto)
    this.paredes.push(teto)
  }

  /**
   * Remove os dados anteriores e arremessa os novos. A cada rolagem sorteia de que ponto da volta da
   * bandeja eles saem e para que ponto perto do meio são jogados, para não caírem sempre no mesmo lugar.
   */
  lancar(lados: LadosFisicos[]) {
    for (const d of this.dados) this.mundo.removeBody(d.corpo)
    this.dados = []
    this.passosParado = 0
    this.tempo = 0
    this.terminou = false

    const l = this.limites
    const { meiaLargura: w, meiaProfundidade: d, centroZ: cz } = l
    const r = this.rng
    // Ponto de saída: qualquer direção em volta da bandeja, perto da borda.
    const ang = r() * Math.PI * 2
    const [sx, sz] = paraDentro(l, Math.cos(ang) * (w - 1.2), cz + Math.sin(ang) * (d - 1.2), 1.3)
    // Alvo: um ponto sorteado na região central (não exatamente no meio).
    const tx = (r() - 0.5) * w * 0.9
    const tz = cz + (r() - 0.5) * d * 0.9
    let dx = tx - sx
    let dz = tz - sz
    const dist = Math.hypot(dx, dz) || 1
    dx /= dist
    dz /= dist
    // Perpendicular ao arremesso: os dados saem lado a lado nessa direção.
    const px = -dz
    const pz = dx
    const colunas = Math.max(1, Math.min(3, lados.length))
    const linhas = Math.ceil(lados.length / colunas)
    const forca = 13 + r() * 9

    lados.forEach((lado, i) => {
      const corpo = new CANNON.Body({
        mass: 1,
        material: this.matDado,
        shape: forma(lado),
        linearDamping: 0.18,
        angularDamping: 0.22,
        allowSleep: true,
        sleepSpeedLimit: 0.25,
        sleepTimeLimit: 0.15,
      })
      const col = (i % colunas) - (colunas - 1) / 2
      const lin = Math.floor(i / colunas) - (linhas - 1) / 2
      const [x, z] = paraDentro(
        l,
        sx + px * col * 1.6 + dx * lin * 1.6 + (r() - 0.5) * 0.5,
        sz + pz * col * 1.6 + dz * lin * 1.6 + (r() - 0.5) * 0.5,
        1,
      )
      corpo.position.set(x, 2.5 + r() * 1.5 + (i % 2) * 0.6, z)
      corpo.quaternion.setFromEuler(r() * Math.PI * 2, r() * Math.PI * 2, r() * Math.PI * 2)
      // Cada dado com um leve desvio de direção e de força, para o grupo abrir ao cair.
      const desvio = (r() - 0.5) * 6
      const f = forca * (0.85 + r() * 0.3)
      corpo.velocity.set(dx * f + px * desvio, 1 + r() * 3, dz * f + pz * desvio)
      corpo.angularVelocity.set((r() - 0.5) * 40, (r() - 0.5) * 40, (r() - 0.5) * 40)
      corpo.addEventListener('collide', (e: { body: CANNON.Body; contact: CANNON.ContactEquation }) => this.colidiu(corpo, e))
      this.mundo.addBody(corpo)
      this.dados.push({ lados: lado, corpo, empurroes: 0 })
    })
  }

  /** Avança um passo fixo. Retorna true quando todos os dados pararam numa face. */
  passo(): boolean {
    if (this.terminou) return true
    this.mundo.step(PASSO)
    this.tempo += PASSO
    this.resgatarFugitivos()

    const parados = this.dados.every(
      (d) =>
        d.corpo.sleepState === CANNON.Body.SLEEPING ||
        (d.corpo.velocity.length() < VEL_PARADO && d.corpo.angularVelocity.length() < ROT_PARADO),
    )
    this.passosParado = parados ? this.passosParado + 1 : 0

    if (this.passosParado >= PASSOS_PARADO || this.tempo > TEMPO_MAXIMO) {
      // Dado "encostado" (sem face plana para cima): dá um empurrão e continua.
      const torto = this.tempo <= TEMPO_MAXIMO ? this.dados.find((d) => this.inclinacao(d) < TOLERANCIA_FACE && d.empurroes < MAX_EMPURROES) : undefined
      if (torto) {
        torto.empurroes++
        torto.corpo.wakeUp()
        torto.corpo.velocity.set((this.rng() - 0.5) * 3, 5, (this.rng() - 0.5) * 3)
        torto.corpo.angularVelocity.set((this.rng() - 0.5) * 12, (this.rng() - 0.5) * 12, (this.rng() - 0.5) * 12)
        this.passosParado = 0
        return false
      }
      this.terminou = true
    }
    return this.terminou
  }

  /** Simula até o fim de uma vez (toque para pular / movimento reduzido). Sem som: seria tudo junto. */
  terminarJa(maxPassos = 60 * 15) {
    this.mudo = true
    for (let i = 0; i < maxPassos && !this.passo(); i++);
    this.mudo = false
    this.terminou = true
  }

  /** Colisão de um dado: avisa o som com a velocidade do impacto (dado contra dado, uma vez só). */
  private colidiu(corpo: CANNON.Body, e: { body: CANNON.Body; contact: CANNON.ContactEquation }) {
    if (this.mudo || !this.aoImpacto) return
    const outro = e.body
    const superficie = outro.material === this.matDado ? 'dado' : outro.material === this.matChao ? 'mesa' : 'parede'
    if (superficie === 'dado' && corpo.id > outro.id) return
    this.aoImpacto(Math.abs(e.contact.getImpactVelocityAlongNormal()), superficie)
  }

  /** Quão "deitado" o dado está: 1 = face (ou base, no d4) perfeitamente plana. */
  private inclinacao(d: DadoFisico) {
    const p = poliedro(d.lados)
    const q = d.corpo.quaternion
    const ys = p.normais.map((n) => q.vmult(new CANNON.Vec3(...n)).y)
    return d.lados === 4 ? -Math.min(...ys) : Math.max(...ys)
  }

  /** Valor de cada dado na posição atual. */
  leitura(): number[] {
    return this.dados.map((d) => {
      const p = poliedro(d.lados)
      const q = d.corpo.quaternion
      if (d.lados === 4) {
        let melhor = 0
        let maiorY = -Infinity
        p.vertices.forEach((v, i) => {
          const y = q.vmult(new CANNON.Vec3(...v)).y
          if (y > maiorY) {
            maiorY = y
            melhor = i
          }
        })
        return p.valorVertice![melhor]
      }
      let melhor = 0
      let maiorY = -Infinity
      p.normais.forEach((n, i) => {
        const y = q.vmult(new CANNON.Vec3(...n)).y
        if (y > maiorY) {
          maiorY = y
          melhor = i
        }
      })
      return p.valorFace[melhor]
    })
  }

  /** Dado que escapou (raro, em quinas): volta para o meio da bandeja. */
  private resgatarFugitivos() {
    const l = this.limites
    const { meiaLargura: w, meiaProfundidade: d, centroZ: cz } = l
    for (const { corpo } of this.dados) {
      const p = corpo.position
      if (p.y < -2 || !dentroDoOctogono(l, p.x, p.z, -1)) {
        p.set((this.rng() - 0.5) * w, 3, cz + (this.rng() - 0.5) * d)
        corpo.velocity.set(0, 0, 0)
        corpo.wakeUp()
      }
    }
  }
}
