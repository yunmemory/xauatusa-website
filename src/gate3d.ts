/**
 * The west gate of XAUAT's Yanta campus as a small three.js scene.
 *
 * Proportions are measured off a frontal photograph of the gate: a long ashlar
 * wall with a meander frieze, four arched openings set in square recesses,
 * and two lower wings whose outer edges flare outward at the base.
 * One unit is roughly 2.25 m.
 */
import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  FogExp2,
  Group,
  HemisphereLight,
  IcosahedronGeometry,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  NoToneMapping,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PointLight,
  Points,
  PointsMaterial,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
  type Material,
  type Texture,
} from 'three'

export type GateApi = {
  /** 0 = establishing view, 1 = through the arch, looking up at the sky. */
  setProgress(p: number): void
  /** Pointer position in the hero, each axis in -1..1. */
  setPointer(x: number, y: number): void
  /** Horizontal drag, in fractions of the hero width. */
  drag(dx: number): void
  dispose(): void
}

export type GateOptions = {
  reduce: boolean
  name: string
  latin: string
  fontFamily: string
  onFirstFrame?: () => void
}

/* ---- measured proportions ---- */
const W = 20
const H = 5.8
const D = 3
const BATTER = 0.16
const FRIEZE = 0.78
const ARCH_X = [-4.6, -1.535, 1.535, 4.6]
const FRAME_W = 1.96
const FRAME_H = 2.46
const ARCH_W = 1.74
const SPRING = 1.42
const WING_TOP = 0.7
const WING_H = 4.35
const WING_FLARE = 1.5
const WING_D = 2.5
const GROUND_Y = -0.36
/** The arch the camera walks through. */
const WALK_X = ARCH_X[2]

const SKY = { zenith: '#081028', mid: '#182b58', horizon: '#4f6cab', glow: '#e3ab7c' }

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const smooth = (t: number) => {
  const x = MathUtils.clamp(t, 0, 1)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function canvas2d(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}

/** Ashlar coursing: five courses, staggered joints. */
function stoneTexture(): CanvasTexture {
  const [c, g] = canvas2d(1024, 512)
  const rand = mulberry32(1956)
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, 1024, 512)
  for (let i = 0; i < 1600; i++) {
    const v = 150 + rand() * 80
    g.fillStyle = `rgba(${v},${v - 6},${v - 14},${0.02 + rand() * 0.04})`
    g.fillRect(rand() * 1024, rand() * 512, 6 + rand() * 60, 3 + rand() * 22)
  }
  const course = 512 / 5
  for (let row = 0; row < 5; row++) {
    for (let k = 0; k < 4; k++) {
      const x = k * 256 + (row % 2 ? 128 : 0)
      const tint = 0.02 + rand() * 0.06
      g.fillStyle = `rgba(90,84,74,${tint})`
      g.fillRect(x, row * course, 256, course)
      if (x + 256 > 1024) g.fillRect(x - 1024, row * course, 256, course)
    }
  }
  g.strokeStyle = 'rgba(60,54,46,0.34)'
  g.lineWidth = 2.5
  for (let row = 0; row < 5; row++) {
    const y = row * course + 1.5
    g.beginPath()
    g.moveTo(0, y)
    g.lineTo(1024, y)
    g.stroke()
    for (let k = 0; k < 4; k++) {
      const x = k * 256 + (row % 2 ? 128 : 0)
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x, y + course)
      g.stroke()
    }
  }
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  t.repeat.set(1 / 3.9, 1 / 1.45)
  return t
}

/** The meander (回纹) band under the coping. */
function meanderTexture(): CanvasTexture {
  const [c, g] = canvas2d(128, 128)
  g.fillStyle = '#ffffff'
  g.fillRect(0, 0, 128, 128)
  g.strokeStyle = 'rgba(60,54,46,0.3)'
  g.lineWidth = 8
  g.lineJoin = 'miter'
  g.beginPath()
  const pts: [number, number][] = [
    [-4, 104],
    [18, 104],
    [18, 26],
    [106, 26],
    [106, 104],
    [46, 104],
    [46, 58],
    [78, 58],
    [78, 78],
  ]
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)))
  g.stroke()
  g.beginPath()
  g.moveTo(106, 104)
  g.lineTo(132, 104)
  g.stroke()
  const t = new CanvasTexture(c)
  t.wrapS = t.wrapT = RepeatWrapping
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  t.repeat.set(Math.round((W - 2 * BATTER) / 0.52), 1.5)
  t.offset.set(0, -0.25)
  return t
}

/** Gold lettering over the arches, drawn with whatever serif the page has loaded. */
function letteringTexture(name: string, latin: string, fontFamily: string): [CanvasTexture, () => void] {
  const [c, g] = canvas2d(2048, 400)
  const t = new CanvasTexture(c)
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 8
  const draw = () => {
    g.clearRect(0, 0, 2048, 400)
    g.fillStyle = '#ffffff'
    g.textBaseline = 'middle'
    g.textAlign = 'center'
    g.font = `900 176px ${fontFamily}`
    const chars = Array.from(name)
    const step = 1820 / chars.length
    chars.forEach((ch, i) => g.fillText(ch, 1024 + (i - (chars.length - 1) / 2) * step, 140))
    g.font = `700 46px Georgia, "Times New Roman", serif`
    const letters = Array.from(latin.toUpperCase())
    const track = 1790 / letters.length
    letters.forEach((ch, i) => g.fillText(ch, 1024 + (i - (letters.length - 1) / 2) * track, 320))
    t.needsUpdate = true
  }
  draw()
  return [t, draw]
}

function archShape(cx: number): Shape {
  const s = new Shape()
  const x0 = cx - FRAME_W / 2
  const x1 = cx + FRAME_W / 2
  s.moveTo(x0, 0)
  s.lineTo(cx - ARCH_W / 2, 0)
  s.lineTo(cx - ARCH_W / 2, SPRING)
  s.absarc(cx, SPRING, ARCH_W / 2, Math.PI, 0, true)
  s.lineTo(cx + ARCH_W / 2, 0)
  s.lineTo(x1, 0)
  s.lineTo(x1, FRAME_H)
  s.lineTo(x0, FRAME_H)
  s.closePath()
  return s
}

function wingShape(side: 1 | -1): Shape {
  const s = new Shape()
  const inner = side * (W / 2 - 0.3)
  const top = side * (W / 2 + WING_TOP)
  const foot = side * (W / 2 + WING_TOP + WING_FLARE)
  s.moveTo(inner, 0)
  s.lineTo(inner, WING_H)
  s.lineTo(top, WING_H)
  s.quadraticCurveTo(top + side * 0.06, 1.15, foot, 0)
  s.closePath()
  return s
}

export function createGateScene(canvas: HTMLCanvasElement, opts: GateOptions): GateApi {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = NoToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false

  const scene = new Scene()
  const horizon = new Color(SKY.horizon).lerp(new Color(SKY.glow), 0.5)
  scene.fog = new FogExp2(horizon, 0.011)
  renderer.setClearColor(new Color(SKY.mid))

  const disposables: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(x: T) => {
    disposables.push(x)
    return x
  }

  /* ---- sky ---- */
  const skyMat = keep(
    new ShaderMaterial({
      side: BackSide,
      depthWrite: false,
      fog: false,
      toneMapped: false,
      uniforms: {
        zenith: { value: new Color(SKY.zenith) },
        mid: { value: new Color(SKY.mid) },
        horizon: { value: new Color(SKY.horizon) },
        glow: { value: new Color(SKY.glow) },
      },
      vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `
        uniform vec3 zenith; uniform vec3 mid; uniform vec3 horizon; uniform vec3 glow; varying vec3 vDir;
        void main(){
          float h = clamp(normalize(vDir).y, 0.0, 1.0);
          vec3 c = mix(horizon, mid, smoothstep(0.0, 0.2, h));
          c = mix(c, zenith, smoothstep(0.16, 0.7, h));
          c = mix(c, glow, (1.0 - smoothstep(0.0, 0.085, h)) * 0.5);
          gl_FragColor = vec4(c, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  )
  const sky = new Mesh(keep(new SphereGeometry(190, 32, 20)), skyMat)
  scene.add(sky)

  /* ---- stars ---- */
  const rand = mulberry32(20261205)
  const starPos = new Float32Array(760 * 3)
  for (let i = 0; i < 760; i++) {
    const y = 0.1 + rand() * 0.9
    const r = Math.sqrt(1 - y * y)
    const a = rand() * Math.PI * 2
    starPos.set([Math.cos(a) * r * 180, y * 180, Math.sin(a) * r * 180], i * 3)
  }
  const starGeo = keep(new BufferGeometry())
  starGeo.setAttribute('position', new BufferAttribute(starPos, 3))
  const starMat = keep(new PointsMaterial({ color: '#f5e3ce', size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0.4, fog: false, depthWrite: false }))
  const stars = new Points(starGeo, starMat)
  scene.add(stars)
  const bigGeo = keep(new BufferGeometry())
  bigGeo.setAttribute('position', new BufferAttribute(starPos.slice(0, 60 * 3), 3))
  const bigMat = keep(new PointsMaterial({ color: '#e9c891', size: 3.2, sizeAttenuation: false, transparent: true, opacity: 0.5, fog: false, depthWrite: false }))
  const bigStars = new Points(bigGeo, bigMat)
  scene.add(bigStars)

  /* ---- materials ---- */
  const stone = keep(stoneTexture())
  const wall = keep(new MeshStandardMaterial({ color: '#e8e3da', map: stone, roughness: 0.93 }))
  const recess = keep(new MeshStandardMaterial({ color: '#a39a8c', roughness: 0.95 }))
  const friezeTex = keep(meanderTexture())
  const friezeMat = keep(new MeshStandardMaterial({ color: '#e1dbd0', map: friezeTex, roughness: 0.93 }))
  const paving = keep(new MeshStandardMaterial({ color: '#676a78', roughness: 0.9 }))
  const groundMat = keep(new MeshStandardMaterial({ color: '#22283a', roughness: 0.95 }))
  const leaf = keep(new MeshStandardMaterial({ color: '#27443c', roughness: 1, flatShading: true }))
  const bark = keep(new MeshStandardMaterial({ color: '#2a2622', roughness: 1 }))
  const [letterTex, redrawLetters] = letteringTexture(opts.name, opts.latin, opts.fontFamily)
  keep(letterTex)
  const gold = keep(
    new MeshStandardMaterial({ color: '#e2b46a', emissive: '#a8742c', emissiveIntensity: 0.55, map: letterTex, transparent: true, depthWrite: false, roughness: 0.4, metalness: 0.55 }),
  )

  /* ---- gate ---- */
  const gate = new Group()
  scene.add(gate)
  const solid = (geo: BufferGeometry, mat: Material, x = 0, y = 0, z = 0) => {
    const m = new Mesh(keep(geo), mat)
    m.position.set(x, y, z)
    m.castShadow = true
    m.receiveShadow = true
    gate.add(m)
    return m
  }

  const body = new Shape()
  body.moveTo(-W / 2, 0)
  for (const cx of ARCH_X) {
    body.lineTo(cx - FRAME_W / 2, 0)
    body.lineTo(cx - FRAME_W / 2, FRAME_H)
    body.lineTo(cx + FRAME_W / 2, FRAME_H)
    body.lineTo(cx + FRAME_W / 2, 0)
  }
  body.lineTo(W / 2, 0)
  body.lineTo(W / 2 - BATTER, H)
  body.lineTo(-W / 2 + BATTER, H)
  body.closePath()
  const bodyGeo = new ExtrudeGeometry(body, { depth: D, bevelEnabled: false })
  bodyGeo.translate(0, 0, -D / 2)
  solid(bodyGeo, wall)

  for (const cx of ARCH_X) {
    const g = new ExtrudeGeometry(archShape(cx), { depth: D - 0.5, bevelEnabled: false, curveSegments: 20 })
    g.translate(0, 0, -(D - 0.5) / 2)
    solid(g, recess)
  }

  solid(new BoxGeometry(W - 2 * BATTER + 0.14, FRIEZE, D + 0.14), friezeMat, 0, H - FRIEZE / 2, 0)
  solid(new BoxGeometry(W - 2 * BATTER + 0.34, 0.14, D + 0.34), wall, 0, H + 0.07, 0)

  for (const side of [-1, 1] as const) {
    const g = new ExtrudeGeometry(wingShape(side), { depth: WING_D, bevelEnabled: false, curveSegments: 24 })
    g.translate(0, 0, -WING_D / 2)
    solid(g, wall)
    solid(new BoxGeometry(WING_TOP + 0.5, 0.12, WING_D + 0.2), wall, side * (W / 2 + WING_TOP / 2 - 0.05), WING_H + 0.06, 0)
  }

  const letters = new Mesh(keep(new PlaneGeometry(6.9, 1.35)), gold)
  letters.position.set(0, 3.72, D / 2 + 0.03)
  gate.add(letters)

  /* ---- terrace, steps, bollards ---- */
  const terrace = solid(new BoxGeometry(36, 0.36, 60), paving, 0, -0.18, -23.2)
  terrace.castShadow = false
  for (let i = 0; i < 2; i++) {
    const s = solid(new BoxGeometry(36, 0.12, 0.7), paving, 0, -0.18 - i * 0.12, 7.15 + i * 0.7)
    s.castShadow = false
  }
  const ground = new Mesh(keep(new PlaneGeometry(600, 600)), groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.position.y = GROUND_Y
  ground.receiveShadow = true
  scene.add(ground)

  const dummy = new Object3D()
  const bollardX = Array.from({ length: 13 }, (_, i) => -13.2 + i * 2.2)
  const balls = new InstancedMesh(keep(new SphereGeometry(0.17, 16, 12)), wall, bollardX.length)
  const posts = new InstancedMesh(keep(new CylinderGeometry(0.09, 0.11, 0.26, 12)), wall, bollardX.length)
  bollardX.forEach((x, i) => {
    dummy.position.set(x, 0.36, 6.3)
    dummy.scale.setScalar(1)
    dummy.updateMatrix()
    balls.setMatrixAt(i, dummy.matrix)
    dummy.position.set(x, 0.13, 6.3)
    dummy.updateMatrix()
    posts.setMatrixAt(i, dummy.matrix)
  })
  balls.castShadow = posts.castShadow = true
  balls.receiveShadow = posts.receiveShadow = true
  scene.add(balls, posts)

  /* ---- trees behind the gate ---- */
  const trees: { x: number; z: number; h: number }[] = []
  for (const row of [0, 1, 2]) {
    for (let x = -19; x <= 19; x += 3.1) {
      const jx = x + (rand() - 0.5) * 1.4
      const z = -5.5 - row * 5.2 + (rand() - 0.5) * 1.6
      if (Math.abs(jx - WALK_X) < 4.6) continue
      trees.push({ x: jx, z, h: 4.6 + rand() * 1.6 + row * 0.5 })
    }
  }
  for (const side of [-1, 1]) {
    trees.push({ x: side * 16.4, z: -5.2, h: 7.8 }, { x: side * 20.5, z: -3.4, h: 6.8 }, { x: side * 24.5, z: -6, h: 8.4 })
  }
  const blobs = new InstancedMesh(keep(new IcosahedronGeometry(1, 1)), leaf, trees.length * 3)
  const trunks = new InstancedMesh(keep(new CylinderGeometry(0.1, 0.16, 1, 6)), bark, trees.length)
  trees.forEach((t, i) => {
    const r = t.h * 0.3
    for (let k = 0; k < 3; k++) {
      dummy.position.set(t.x + (rand() - 0.5) * r * 0.9, t.h - r * (0.55 + k * 0.38) + rand() * 0.3, t.z + (rand() - 0.5) * r * 0.9)
      dummy.scale.set(r * (0.9 + rand() * 0.4), r * (0.8 + rand() * 0.3), r * (0.9 + rand() * 0.4))
      dummy.rotation.set(rand() * 3, rand() * 3, rand() * 3)
      dummy.updateMatrix()
      blobs.setMatrixAt(i * 3 + k, dummy.matrix)
    }
    dummy.rotation.set(0, 0, 0)
    dummy.position.set(t.x, (t.h - r) / 2, t.z)
    dummy.scale.set(1, t.h - r, 1)
    dummy.updateMatrix()
    trunks.setMatrixAt(i, dummy.matrix)
  })
  blobs.castShadow = true
  scene.add(blobs, trunks)

  /* ---- light: low warm sun in front, cool sky, lanterns in the arches ---- */
  scene.add(new HemisphereLight('#90a8e0', '#2a2f45', 1.75))
  const sun = new DirectionalLight('#ffd9b2', 3.05)
  sun.position.set(-13, 9.5, 19)
  sun.target.position.set(0, 2, 0)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.camera.left = -22
  sun.shadow.camera.right = 22
  sun.shadow.camera.top = 16
  sun.shadow.camera.bottom = -10
  sun.shadow.camera.near = 2
  sun.shadow.camera.far = 70
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.03
  scene.add(sun, sun.target)
  const rim = new DirectionalLight('#6f8fd8', 0.9)
  rim.position.set(18, 9, -14)
  scene.add(rim)
  for (const cx of ARCH_X) {
    const lamp = new PointLight('#ffc27e', 5.5, 7.5, 2)
    lamp.position.set(cx, 1.95, 0)
    scene.add(lamp)
  }

  /* ---- camera ---- */
  const camera = new PerspectiveCamera(30, 1, 0.08, 500)
  let w = 1
  let h = 1
  let progress = 0
  let px = 0
  let py = 0
  let sx = 0
  let sy = 0
  let dragAz = 0
  let raf = 0
  let visible = true
  let first = true
  let disposed = false
  const pos = new Vector3()
  const tgt = new Vector3()
  const a3 = new Vector3()
  const b3 = new Vector3()

  const KEYS = {
    B: { pos: new Vector3(WALK_X, 1.12, 10), tgt: new Vector3(WALK_X, 1.2, 0), shift: 0.05, fov: 34 },
    C: { pos: new Vector3(WALK_X, 1.12, -0.6), tgt: new Vector3(WALK_X, 1.9, -12), shift: 0, fov: 46 },
    E: { pos: new Vector3(WALK_X, 2.2, -7.5), tgt: new Vector3(WALK_X, 26, -20), shift: 0, fov: 50 },
  }

  const frame = (time: number) => {
    const aspect = w / h
    const wide = MathUtils.clamp((aspect - 0.55) / 1.2, 0, 1)
    const fov0 = MathUtils.lerp(40, 30, wide)
    const frameW = MathUtils.lerp(12.6, 42, wide)
    const hfov = 2 * Math.atan(Math.tan(MathUtils.degToRad(fov0) / 2) * aspect)
    const dist = frameW / (2 * Math.tan(hfov / 2))
    const idle = 1 - smooth(progress / 0.3)
    sx += (px - sx) * 0.06
    sy += (py - sy) * 0.06
    const drift = opts.reduce ? 0 : Math.sin(time * 0.18) * 2.2
    const az = MathUtils.degToRad(MathUtils.lerp(15, 23, wide) + (drift + sx * 5 + dragAz) * idle)
    const eye = 1.45 + sy * -0.35 * idle
    a3.set(Math.sin(az) * dist, eye, Math.cos(az) * dist)
    b3.set(0, eye, 0)
    const shift0 = MathUtils.lerp(0.24, 0.27, wide)

    let fov = fov0
    let shift = shift0
    if (progress <= 0.5) {
      const t = smooth(progress / 0.5)
      pos.lerpVectors(a3, KEYS.B.pos, t)
      tgt.lerpVectors(b3, KEYS.B.tgt, t)
      fov = MathUtils.lerp(fov0, KEYS.B.fov, t)
      shift = MathUtils.lerp(shift0, KEYS.B.shift, t)
    } else if (progress <= 0.8) {
      const t = smooth((progress - 0.5) / 0.3)
      pos.lerpVectors(KEYS.B.pos, KEYS.C.pos, t)
      tgt.lerpVectors(KEYS.B.tgt, KEYS.C.tgt, t)
      fov = MathUtils.lerp(KEYS.B.fov, KEYS.C.fov, t)
      shift = MathUtils.lerp(KEYS.B.shift, 0, t)
    } else {
      const t = smooth((progress - 0.8) / 0.2)
      pos.lerpVectors(KEYS.C.pos, KEYS.E.pos, t)
      tgt.lerpVectors(KEYS.C.tgt, KEYS.E.tgt, t)
      fov = MathUtils.lerp(KEYS.C.fov, KEYS.E.fov, t)
      shift = 0
    }
    camera.fov = fov
    camera.aspect = aspect
    camera.position.copy(pos)
    camera.lookAt(tgt)
    // Lens shift, as on an architectural camera: verticals stay vertical while the gate sits low in the frame.
    camera.setViewOffset(w, h, 0, -shift * h, w, h)
    const night = smooth((progress - 0.25) / 0.6)
    starMat.opacity = 0.4 + 0.6 * night
    bigMat.opacity = 0.5 + 0.5 * night
    stars.rotation.y = bigStars.rotation.y = time * 0.004
  }

  const render = (now: number) => {
    frame(now / 1000)
    renderer.render(scene, camera)
    if (first) {
      first = false
      opts.onFirstFrame?.()
    }
  }

  const loop = (now: number) => {
    if (disposed) return
    raf = 0
    render(now)
    if (visible && !opts.reduce) raf = requestAnimationFrame(loop)
  }
  const kick = () => {
    if (!raf && !disposed) raf = requestAnimationFrame(loop)
  }

  const resize = () => {
    const r = canvas.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return
    w = r.width
    h = r.height
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2))
    renderer.setSize(w, h, false)
    kick()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting
    if (visible) kick()
  })
  io.observe(canvas)
  const onVis = () => {
    if (!document.hidden) kick()
  }
  document.addEventListener('visibilitychange', onVis)

  renderer.shadowMap.needsUpdate = true
  resize()

  // Redraw the lettering once the display face is in.
  const face = `900 176px ${opts.fontFamily}`
  if (document.fonts?.load) {
    document.fonts
      .load(face, opts.name)
      .then(() => {
        if (disposed) return
        redrawLetters()
        kick()
      })
      .catch(() => {})
  }

  const lost = (e: Event) => e.preventDefault()
  canvas.addEventListener('webglcontextlost', lost)

  return {
    setProgress(p) {
      progress = MathUtils.clamp(p, 0, 1)
      kick()
    },
    setPointer(x, y) {
      px = MathUtils.clamp(x, -1, 1)
      py = MathUtils.clamp(y, -1, 1)
      kick()
    },
    drag(dx) {
      dragAz = MathUtils.clamp(dragAz - dx * 70, -38, 30)
      kick()
    },
    dispose() {
      disposed = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      canvas.removeEventListener('webglcontextlost', lost)
      disposables.forEach((d) => d.dispose())
      ;(stone as Texture).dispose()
      renderer.dispose()
    },
  }
}
