/**
 * Cena 3D do dice tray: bandeja, luzes, câmera e os dados (three.js), movidos pela física de `fisica.ts`.
 * Este módulo é carregado sob demanda (import dinâmico) para não pesar a abertura do app.
 */
import * as THREE from 'three'
import { tocarImpacto } from '@/lib/somDados'
import { FisicaBandeja, verticesOctogono, type LimitesBandeja } from './fisica'
import { criarMalhaDado, prepararFonte, type TemaDado } from './malhas'
import type { LadosFisicos } from './poliedros'

import type { EstadoDado } from '../rolagem'

/** Física um pouco acelerada: a rolagem fica mais ágil sem parecer irreal. */
const VELOCIDADE = 1.3
const PASSO = 1 / 60
const ALTURA_CAMERA = 14.5

export class CenaDados {
  private renderer: THREE.WebGLRenderer
  private cena = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  private fisica = new FisicaBandeja()
  private malhas: THREE.Mesh[] = []
  /** Anéis brilhantes no chão, embaixo dos dados mantidos. */
  private aneis: THREE.Mesh[] = []
  private bandeja = new THREE.Group()
  private luz: THREE.DirectionalLight
  private quadro = 0
  private acumulado = 0
  private ultimo = 0
  private aoParar: ((valores: number[]) => void) | null = null
  private rolando = false
  private pulsar = false
  private destruida = false
  /** Toque para pular chegou antes dos dados entrarem na bandeja. */
  private pularPendente = false
  /** Sem som (cena escondida do aquecimento). */
  silenciosa = false

  constructor(canvas: HTMLCanvasElement) {
    this.fisica.aoImpacto = (v, sup) => {
      if (!this.silenciosa) tocarImpacto(v, sup)
    }
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFShadowMap

    this.camera.position.set(0, ALTURA_CAMERA, 3.4)
    this.camera.lookAt(0, 0, 0)

    this.cena.add(new THREE.HemisphereLight(0xf2ede4, 0x2a1214, 1.6))
    this.luz = new THREE.DirectionalLight(0xfff4e6, 2.8)
    this.luz.position.set(-7, 18, 6)
    this.luz.castShadow = true
    this.luz.shadow.mapSize.set(1024, 1024)
    this.luz.shadow.radius = 4
    this.luz.shadow.bias = -0.0005
    const sc = this.luz.shadow.camera
    sc.left = sc.bottom = -14
    sc.right = sc.top = 14
    sc.near = 1
    sc.far = 50
    this.cena.add(this.luz)
    // Brilho avermelhado vindo de baixo da bandeja, no clima da identidade visual.
    const brasa = new THREE.PointLight(0xb81d2c, 18, 30, 1.6)
    brasa.position.set(4, 3, 4)
    this.cena.add(brasa)

    this.cena.add(this.bandeja)
    this.loop = this.loop.bind(this)
    this.quadro = requestAnimationFrame(this.loop)
  }

  /** Ajusta tela e bandeja ao tamanho do canvas. */
  redimensionar(largura: number, altura: number) {
    if (!largura || !altura) return
    this.renderer.setSize(largura, altura, false)
    this.camera.aspect = largura / altura
    this.camera.updateProjectionMatrix()
    // A matriz da câmera só é atualizada no render; o raycast abaixo precisa dela agora.
    this.camera.updateMatrixWorld()

    // Área do chão visível: projeta os cantos da tela no plano y = 0.
    const ray = new THREE.Raycaster()
    const chao = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)
    const ponto = (x: number, y: number) => {
      ray.setFromCamera(new THREE.Vector2(x, y), this.camera)
      return ray.ray.intersectPlane(chao, new THREE.Vector3()) ?? new THREE.Vector3(x * 8, 0, -y * 5)
    }
    const fundoEsq = ponto(-1, 1)
    const frente = ponto(-1, -1)
    const margem = 0.6
    // Em perspectiva a frente (base da tela) é mais estreita que o fundo: usa a mais estreita.
    const meiaLargura = Math.min(Math.abs(fundoEsq.x), Math.abs(frente.x)) - margem
    const zFundo = fundoEsq.z + margem
    const zFrente = frente.z - margem
    const limites = {
      meiaLargura,
      meiaProfundidade: (zFrente - zFundo) / 2,
      centroZ: (zFrente + zFundo) / 2,
    }
    this.fisica.definirLimites(limites)
    this.montarBandeja(limites)
  }

  /** Bandeja em octógono: feltro com os anéis de runas e uma borda baixa com friso vermelho. */
  private montarBandeja(l: LimitesBandeja) {
    for (const filho of [...this.bandeja.children]) {
      this.bandeja.remove(filho)
      if (filho instanceof THREE.Mesh) {
        filho.geometry.dispose()
        const m = filho.material as THREE.MeshStandardMaterial
        m.map?.dispose()
        m.dispose()
      }
    }
    const { meiaLargura: w, meiaProfundidade: d, centroZ: cz } = l
    const vs = verticesOctogono(l)

    // Feltro no formato do octógono. A forma fica no plano XY e é deitada no chão (y do shape → −z).
    const forma = new THREE.Shape(vs.map(([x, z]) => new THREE.Vector2(x, -(z - cz))))
    const geo = new THREE.ShapeGeometry(forma)
    // UV num quadrado em volta da bandeja, para os anéis de runas ficarem redondos e centrados.
    const lado = Math.max(w, d) * 2 + 6
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / lado + 0.5, pos.getY(i) / lado + 0.5)
    uv.needsUpdate = true
    const fundo = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: texturaFeltro(), roughness: 0.95, metalness: 0 }))
    fundo.rotation.x = -Math.PI / 2
    fundo.position.z = cz
    fundo.receiveShadow = true
    this.bandeja.add(fundo)

    // Borda baixa nos oito lados (as paredes da física são invisíveis e mais altas).
    const mat = new THREE.MeshStandardMaterial({ color: 0x3a3a40, roughness: 0.55, metalness: 0.25 })
    const friso = new THREE.MeshStandardMaterial({ color: 0xb81d2c, emissive: 0xb81d2c, emissiveIntensity: 0.6, roughness: 0.5 })
    const e = 0.35
    const h = 0.55
    vs.forEach(([ax, az], i) => {
      const [bx, bz] = vs[(i + 1) % vs.length]
      const comp = Math.hypot(bx - ax, bz - az)
      let nx = (bz - az) / comp
      let nz = -(bx - ax) / comp
      const mx = (ax + bx) / 2
      const mz = (az + bz) / 2
      if (nx * mx + nz * (mz - cz) < 0) {
        nx = -nx
        nz = -nz
      }
      const giro = Math.atan2(-(bz - az), bx - ax)
      // Um pouco mais comprida que o lado, para fechar as quinas.
      const b = new THREE.Mesh(new THREE.BoxGeometry(comp + e * 0.85, h, e), mat)
      b.position.set(mx + (nx * e) / 2, h / 2, mz + (nz * e) / 2)
      b.rotation.y = giro
      b.castShadow = b.receiveShadow = true
      this.bandeja.add(b)
      const f = new THREE.Mesh(new THREE.BoxGeometry(comp + 0.04, 0.02, 0.09), friso)
      f.position.set(mx + (nx * e) / 2, h + 0.01, mz + (nz * e) / 2)
      f.rotation.y = giro
      this.bandeja.add(f)
    })
  }

  /** Joga os dados. Resolve com o valor de cada dado (na ordem pedida) quando todos param. */
  async lancar(lados: LadosFisicos[], tema: TemaDado): Promise<number[]> {
    this.pularPendente = false
    await prepararFonte()
    if (this.destruida) return []
    for (const m of this.malhas) {
      this.cena.remove(m)
      for (const mat of m.material as THREE.Material[]) mat.dispose()
    }
    this.malhas = lados.map((l) => {
      const m = criarMalhaDado(l, tema)
      this.cena.add(m)
      return m
    })
    this.pulsar = false
    this.limparAneis()
    this.fisica.lancar(lados)
    this.sincronizar()
    this.acumulado = 0
    this.ultimo = performance.now()
    this.rolando = true
    const promessa = new Promise<number[]>((resolve) => {
      this.aoParar = resolve
    })
    if (this.pularPendente) this.pular()
    return promessa
  }

  /** Toque para pular: simula até o fim na hora. */
  pular() {
    if (!this.rolando) {
      this.pularPendente = true
      return
    }
    this.pularPendente = false
    this.fisica.terminarJa()
    this.sincronizar()
    this.finalizar()
  }

  /** Destaca os dados depois da rolagem: mantido brilha, descartado escurece. */
  destacar(estados: EstadoDado[], critico = false) {
    this.pulsar = critico
    this.limparAneis()
    this.malhas.forEach((m, i) => {
      const estado = estados[i] ?? 'somado'
      for (const mat of m.material as THREE.MeshStandardMaterial[]) {
        mat.emissive.set(estado === 'mantido' ? 0xb81d2c : 0x000000)
        mat.emissiveIntensity = estado === 'mantido' ? 0.18 : 0
        mat.opacity = estado === 'descartado' ? 0.55 : 1
        mat.color.set(estado === 'descartado' ? 0x8a8a8a : 0xffffff)
      }
      if (estado === 'mantido') {
        const anel = new THREE.Mesh(
          new THREE.RingGeometry(1.15, 1.45, 48),
          new THREE.MeshBasicMaterial({ color: 0xe85d68, transparent: true, opacity: 0.85, depthWrite: false }),
        )
        anel.rotation.x = -Math.PI / 2
        anel.position.set(m.position.x, 0.02, m.position.z)
        this.cena.add(anel)
        this.aneis.push(anel)
      }
    })
  }

  private limparAneis() {
    for (const a of this.aneis) {
      this.cena.remove(a)
      a.geometry.dispose()
      ;(a.material as THREE.Material).dispose()
    }
    this.aneis = []
  }

  destruir() {
    this.destruida = true
    cancelAnimationFrame(this.quadro)
    this.aoParar = null
    this.limparAneis()
    this.renderer.dispose()
    // Libera o contexto WebGL na hora (o navegador limita quantos podem existir).
    this.renderer.forceContextLoss()
  }

  private finalizar() {
    this.rolando = false
    const cb = this.aoParar
    this.aoParar = null
    cb?.(this.fisica.leitura())
  }

  private sincronizar() {
    this.fisica.dados.forEach((d, i) => {
      const m = this.malhas[i]
      if (!m) return
      m.position.set(d.corpo.position.x, d.corpo.position.y, d.corpo.position.z)
      m.quaternion.set(d.corpo.quaternion.x, d.corpo.quaternion.y, d.corpo.quaternion.z, d.corpo.quaternion.w)
    })
  }

  private loop(agora: number) {
    if (this.destruida) return
    this.quadro = requestAnimationFrame(this.loop)
    if (this.rolando) {
      this.acumulado += (Math.min(agora - this.ultimo, 100) / 1000) * VELOCIDADE
      this.ultimo = agora
      let passos = 0
      while (this.acumulado >= PASSO && passos < 8) {
        this.acumulado -= PASSO
        passos++
        if (this.fisica.passo()) break
      }
      this.sincronizar()
      if (this.fisica.terminou) this.finalizar()
    }
    if (this.pulsar) {
      // Crítico: o anel pulsa e cresce um pouco.
      const k = 0.5 + 0.5 * Math.sin(agora / 160)
      for (const a of this.aneis) {
        ;(a.material as THREE.MeshBasicMaterial).opacity = 0.55 + 0.45 * k
        a.scale.setScalar(1 + 0.12 * k)
      }
    }
    this.renderer.render(this.cena, this.camera)
  }
}

let feltro: THREE.CanvasTexture | null = null

/** Feltro escuro com grão e os anéis de runas do fundo da ficha (FUNDO_ANEIS), bem discretos. */
function texturaFeltro(): THREE.CanvasTexture {
  if (feltro) return feltro.clone()
  const t = 1024
  const c = document.createElement('canvas')
  c.width = c.height = t
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(t / 2, t / 2, t * 0.1, t / 2, t / 2, t * 0.7)
  g.addColorStop(0, '#3a3034')
  g.addColorStop(1, '#1a1719')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, t, t)
  const img = ctx.getImageData(0, 0, t, t)
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 18
    img.data[i] += n
    img.data[i + 1] += n
    img.data[i + 2] += n
  }
  ctx.putImageData(img, 0, 0)
  // Anéis (mesmos raios e tracejados do fundo da ficha, em escala).
  const s = t / 200
  const aneis: [number, number, number[]][] = [
    [96, 0.6, []],
    [88, 1.4, [2, 3, 7, 2, 1, 4]],
    [72, 0.5, []],
    [64, 2.2, [1, 5, 3, 2, 9, 3]],
    [40, 0.5, []],
  ]
  ctx.strokeStyle = 'rgba(232, 93, 104, 0.32)'
  for (const [r, w, tr] of aneis) {
    ctx.beginPath()
    ctx.setLineDash(tr.map((x) => x * s))
    ctx.lineWidth = w * s
    ctx.arc(t / 2, t / 2, r * s * 0.9, 0, Math.PI * 2)
    ctx.stroke()
  }
  feltro = new THREE.CanvasTexture(c)
  feltro.colorSpace = THREE.SRGBColorSpace
  return feltro
}
