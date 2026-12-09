/**
 * Malhas (three.js) dos dados: uma face = um grupo com material próprio, com o número desenhado
 * numa textura de canvas. No d4 cada face mostra os números dos três vértices, perto de cada canto.
 */
import * as THREE from 'three'
import { poliedro, type LadosFisicos, type Poliedro } from './poliedros'

import type { TemaDado } from '../rolagem'
export type { TemaDado }

const CORES: Record<TemaDado, { corpo: string; borda: string; numero: string }> = {
  teste: { corpo: '#1d1d21', borda: 'rgba(237,233,226,0.10)', numero: '#ece7dd' },
  dano: { corpo: '#5c111b', borda: 'rgba(255,220,220,0.14)', numero: '#f4ece2' },
}

const TAM = 128
const FONTE = "Cinzel, 'Times New Roman', serif"

type V = [number, number, number]
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const cross = (a: V, b: V): V => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const norm = (a: V): V => {
  const l = Math.hypot(a[0], a[1], a[2])
  return [a[0] / l, a[1] / l, a[2] / l]
}

/** UV de cada vértice da face: o centro da face vai para o centro da textura, "para cima" = meio da 1ª aresta. */
function uvsDaFace(p: Poliedro, f: number): [number, number][] {
  const idx = p.faces[f]
  const vs = idx.map((i) => p.vertices[i])
  const c = vs.reduce<V>((a, v) => [a[0] + v[0] / vs.length, a[1] + v[1] / vs.length, a[2] + v[2] / vs.length], [0, 0, 0])
  const n = p.normais[f]
  const meio: V = [(vs[0][0] + vs[1][0]) / 2, (vs[0][1] + vs[1][1]) / 2, (vs[0][2] + vs[1][2]) / 2]
  const cima = norm(sub(meio, c))
  const direita = cross(cima, n)
  const r = Math.max(...vs.map((v) => Math.hypot(...sub(v, c))))
  const s = 0.48 / r
  return vs.map((v) => {
    const d = sub(v, c)
    return [0.5 + dot(d, direita) * s, 0.5 + dot(d, cima) * s]
  })
}

const texturas = new Map<string, THREE.CanvasTexture>()

function textura(p: Poliedro, f: number, tema: TemaDado): THREE.CanvasTexture {
  const chave = `${p.lados}-${tema}-${f}`
  const pronta = texturas.get(chave)
  if (pronta) return pronta

  const cor = CORES[tema]
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = TAM
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = cor.corpo
  ctx.fillRect(0, 0, TAM, TAM)

  // Contorno da face (dá a impressão de quina).
  const uvs = uvsDaFace(p, f)
  const px = (uv: [number, number]) => [uv[0] * TAM, (1 - uv[1]) * TAM] as const
  ctx.beginPath()
  uvs.forEach((uv, i) => (i ? ctx.lineTo(...px(uv)) : ctx.moveTo(...px(uv))))
  ctx.closePath()
  ctx.strokeStyle = cor.borda
  ctx.lineWidth = 6
  ctx.stroke()

  ctx.fillStyle = cor.numero
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  if (p.lados === 4) {
    // Um número perto de cada canto, com o "topo" do número apontando para o canto.
    p.faces[f].forEach((vi, k) => {
      const [x, y] = px(uvs[k])
      const dx = x - TAM / 2
      const dy = y - TAM / 2
      ctx.save()
      ctx.translate(TAM / 2 + dx * 0.55, TAM / 2 + dy * 0.55)
      ctx.rotate(Math.atan2(dx, -dy))
      ctx.font = `700 ${TAM * 0.2}px ${FONTE}`
      ctx.fillText(String(p.valorVertice![vi]), 0, 0)
      ctx.restore()
    })
  } else {
    const valor = p.valorFace[f]
    const tamanho = { 6: 0.42, 8: 0.36, 10: 0.32, 12: 0.32, 20: 0.28 }[p.lados] * TAM * (valor >= 10 ? 0.9 : 1)
    // No d10 o centro dos vértices fica perto da ponta larga; desce um pouco o número.
    const y = TAM / 2 + (p.lados === 10 ? TAM * 0.04 : 0)
    ctx.font = `700 ${tamanho}px ${FONTE}`
    ctx.fillText(String(valor), TAM / 2, y)
    if (valor === 6 || valor === 9) {
      // Sublinhado para diferenciar 6 de 9.
      const w = tamanho * 0.45
      ctx.fillRect(TAM / 2 - w / 2, y + tamanho * 0.42, w, Math.max(2, tamanho * 0.07))
    }
  }

  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  texturas.set(chave, t)
  return t
}

const geometrias = new Map<LadosFisicos, THREE.BufferGeometry>()

function geometria(p: Poliedro): THREE.BufferGeometry {
  const pronta = geometrias.get(p.lados)
  if (pronta) return pronta
  const pos: number[] = []
  const nor: number[] = []
  const uv: number[] = []
  const g = new THREE.BufferGeometry()
  let inicio = 0
  p.faces.forEach((face, f) => {
    const uvs = uvsDaFace(p, f)
    const n = p.normais[f]
    // Leque de triângulos a partir do 1º vértice.
    for (let k = 1; k < face.length - 1; k++) {
      for (const j of [0, k, k + 1]) {
        pos.push(...p.vertices[face[j]])
        nor.push(...n)
        uv.push(...uvs[j])
      }
    }
    const qtd = (face.length - 2) * 3
    g.addGroup(inicio, qtd, f)
    inicio += qtd
  })
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geometrias.set(p.lados, g)
  return g
}

/** Cria a malha de um dado. Cada dado tem materiais próprios para poder ser destacado sozinho. */
export function criarMalhaDado(lados: LadosFisicos, tema: TemaDado): THREE.Mesh {
  const p = poliedro(lados)
  const materiais = p.faces.map(
    (_, f) =>
      new THREE.MeshStandardMaterial({
        map: textura(p, f, tema),
        roughness: 0.42,
        metalness: 0.12,
        transparent: true,
      }),
  )
  const malha = new THREE.Mesh(geometria(p), materiais)
  malha.castShadow = true
  malha.receiveShadow = true
  return malha
}

/** Garante que a fonte dos números já carregou antes de desenhar as texturas. */
export async function prepararFonte() {
  try {
    await document.fonts.load(`700 40px Cinzel`)
  } catch {
    // Sem a fonte, o canvas usa a serifada padrão.
  }
}
