/**
 * Formas dos dados (d4, d6, d8, d10, d12, d20) a partir só dos vértices: as faces saem de um
 * fecho convexo simples, em ordem anti-horária vista de fora (o formato que o cannon-es pede).
 */
export type LadosFisicos = 4 | 6 | 8 | 10 | 12 | 20

type V = [number, number, number]

export interface Poliedro {
  lados: LadosFisicos
  vertices: V[]
  /** Índices dos vértices de cada face, anti-horário visto de fora. */
  faces: number[][]
  /** Normal (unitária, para fora) de cada face. */
  normais: V[]
  /** Valor de cada face (d6..d20) — lido na face virada para cima. */
  valorFace: number[]
  /** d4: valor de cada vértice — lido no vértice que aponta para cima. */
  valorVertice?: number[]
}

const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V): V => {
  const l = Math.hypot(a[0], a[1], a[2])
  return [a[0] / l, a[1] / l, a[2] / l]
}

function fechoConvexo(vs: V[]): { faces: number[][]; normais: V[] } {
  const EPS = 1e-6
  const faces: number[][] = []
  const normais: V[] = []
  const n = vs.length
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++) {
        let nr = cross(sub(vs[j], vs[i]), sub(vs[k], vs[i]))
        const len = Math.hypot(...nr)
        if (len < EPS) continue
        nr = [nr[0] / len, nr[1] / len, nr[2] / len]
        const d = dot(nr, vs[i])
        let acima = 0
        let abaixo = 0
        for (const v of vs) {
          const s = dot(nr, v) - d
          if (s > EPS) acima++
          else if (s < -EPS) abaixo++
        }
        if (acima && abaixo) continue
        if (acima) nr = [-nr[0], -nr[1], -nr[2]]
        if (normais.some((m) => dot(m, nr) > 1 - 1e-6)) continue
        const dd = dot(nr, vs[i])
        const idx = vs.map((_, t) => t).filter((t) => Math.abs(dot(nr, vs[t]) - dd) < 1e-5)
        // Ordena em volta do centro, anti-horário em relação à normal.
        const c = idx.reduce<V>((acc, t) => [acc[0] + vs[t][0] / idx.length, acc[1] + vs[t][1] / idx.length, acc[2] + vs[t][2] / idx.length], [0, 0, 0])
        const u = norm(sub(vs[idx[0]], c))
        const w = cross(nr, u)
        idx.sort((a, b) => {
          const pa = sub(vs[a], c)
          const pb = sub(vs[b], c)
          return Math.atan2(dot(pa, w), dot(pa, u)) - Math.atan2(dot(pb, w), dot(pb, u))
        })
        faces.push(idx)
        normais.push(nr)
      }
  return { faces, normais }
}

function escalar(vs: V[], raio: number): V[] {
  const r = Math.max(...vs.map((v) => Math.hypot(...v)))
  return vs.map((v) => [(v[0] / r) * raio, (v[1] / r) * raio, (v[2] / r) * raio])
}

/** Numera faces opostas somando `lados + 1` (ou `lados - 1` no d10 de 0–9 → aqui 1–10 somam 11). */
function numerarOpostas(normais: V[], lados: number): number[] {
  const valor = new Array<number>(normais.length).fill(0)
  let proximo = 1
  for (let i = 0; i < normais.length; i++) {
    if (valor[i]) continue
    const oposta = normais.findIndex((m, j) => j !== i && !valor[j] && dot(m, normais[i]) < -0.999)
    valor[i] = proximo
    if (oposta >= 0) valor[oposta] = lados + 1 - proximo
    proximo++
  }
  return valor
}

const PHI = (1 + Math.sqrt(5)) / 2

function verticesDe(lados: LadosFisicos): V[] {
  switch (lados) {
    case 4:
      return [
        [1, 1, 1],
        [1, -1, -1],
        [-1, 1, -1],
        [-1, -1, 1],
      ]
    case 6: {
      const v: V[] = []
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z])
      return v
    }
    case 8:
      return [
        [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
      ]
    case 10: {
      // Trapezoedro pentagonal: polos em ±1 e anel em zigue-zague em ±h; h garante faces planas.
      const c = Math.cos(Math.PI / 5)
      const h = (1 - c) / (1 + c)
      const v: V[] = [
        [0, 1, 0],
        [0, -1, 0],
      ]
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5
        v.push([Math.cos(a), i % 2 ? h : -h, Math.sin(a)])
      }
      return v
    }
    case 12: {
      const v: V[] = []
      for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) v.push([x, y, z])
      const a = 1 / PHI
      for (const s of [-1, 1])
        for (const t of [-1, 1]) {
          v.push([0, s * a, t * PHI])
          v.push([s * a, t * PHI, 0])
          v.push([s * PHI, 0, t * a])
        }
      return v
    }
    case 20: {
      const v: V[] = []
      for (const s of [-1, 1])
        for (const t of [-1, 1]) {
          v.push([0, s, t * PHI])
          v.push([s, t * PHI, 0])
          v.push([s * PHI, 0, t])
        }
      return v
    }
  }
}

/** Raio (distância do centro ao vértice) de cada dado, em unidades da cena. */
export const RAIO: Record<LadosFisicos, number> = { 4: 1.05, 6: 0.88, 8: 0.95, 10: 0.95, 12: 0.98, 20: 1.02 }

const cache = new Map<LadosFisicos, Poliedro>()

export function poliedro(lados: LadosFisicos): Poliedro {
  const pronto = cache.get(lados)
  if (pronto) return pronto
  const vertices = escalar(verticesDe(lados), RAIO[lados])
  const { faces, normais } = fechoConvexo(vertices)
  if (faces.length !== (lados === 4 ? 4 : lados)) throw new Error(`d${lados}: ${faces.length} faces`)
  const p: Poliedro = {
    lados,
    vertices,
    faces,
    normais,
    valorFace: lados === 4 ? faces.map(() => 0) : numerarOpostas(normais, lados),
    valorVertice: lados === 4 ? [1, 2, 3, 4] : undefined,
  }
  cache.set(lados, p)
  return p
}
