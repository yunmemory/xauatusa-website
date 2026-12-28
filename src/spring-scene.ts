/**
 * The Spring Festival card: a picture built from layers of cut paper, lit by one lamp. Plain WebGL 2, no library.
 *
 * Every piece (a tower, the ram, a wave) was modelled as sheets of paper and rendered offline by itself, with the shadows
 * inside the piece. Here the pieces stand at different depths, and the shadow of each one on everything behind it is
 * worked out for every frame, so shadows spread as a piece lifts and follow the lamp as it moves.
 *
 * World units: 1 unit is about a hundredth of the wide picture's width; y points up; z points at the viewer.
 */

export type Piece = { b: number[]; z: number; w: number; h: number; tile?: number; anchor?: number[]; flat?: [number, number, number] }
export type SpringArt = { meta: Record<string, Piece>; src: Record<string, string> }
type Options = {
  art: SpringArt
  /** which title sheet to use */
  title: string
  still: boolean
  /** where the page wants the title, and where the picture ends and the words begin; CSS pixels inside the canvas */
  boxes: () => { title: [number, number, number, number]; front: number }
  onReady: () => void
}
/** A camera for filming: how large a unit is, what it looks at, and where the edges of the picture are taken to be. */
export type Shot = { unit: number; x: number; y: number; half: number; top: number; bottom: number }
export type Spring = {
  destroy: () => void
  refresh: () => void
  seek: (t: number, shot?: Shot) => void
  setTitle: (name: string, at?: number) => void
}

/* ---------------------------------- shaders --------------------------------- */

const VS = `#version 300 es
uniform vec4 uM; uniform vec2 uT; uniform vec4 uRect; uniform vec4 uUv; uniform vec2 uSize; uniform vec2 uShift;
out vec2 vUv; out vec2 vP;
void main(){
  vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1); vec2 p=uRect.xy+q*uRect.zw;
  vUv=uUv.xy+q*uUv.zw; vec2 s=vec2(uM.x*p.x+uM.z*p.y,uM.y*p.x+uM.w*p.y)+uT+uShift; vP=s;
  gl_Position=vec4(s/uSize*vec2(2,-2)+vec2(-1,1),0,1);
}`

const COMMON = `#version 300 es
precision highp float; precision highp sampler2DArray;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
`

/** How much of the lamp gets past a piece: its outline, softened by how far the sheet behind it is. */
const SHADOW_FS = `${COMMON}
uniform sampler2D uTex; uniform float uLod,uSheet,uTile,uA; uniform vec2 uR; in vec2 vUv; out vec4 o;
float a(vec2 uv){
  vec2 d=abs(uv-.5)-.5;
  if(uSheet>.5){ if(max(d.x,d.y)>-.004) return 1.; }
  else if(uTile>.5){ if(uv.y<0.) return 0.; }
  else if(max(d.x,d.y)>0.) return 0.;
  return textureLod(uTex,uv,uLod).a;
}
void main(){
  // a disc of samples on a spiral, turned a little from pixel to pixel; the lamp's own falloff
  float s=0.,n=0.,r0=hash(gl_FragCoord.xy)*6.283;
  for(int i=0;i<18;i++){ float f=(float(i)+.5)/18., r=sqrt(f), t=float(i)*2.39996+r0*.35, k=exp(-f*1.5); s+=k*a(vUv+uR*r*vec2(cos(t),sin(t))); n+=k; }
  o=vec4(1.-s/n*uA);
}`

const PIECE_FS = `${COMMON}
uniform sampler2D uTex; uniform sampler2DArray uShadow; uniform float uSlab,uSheet,uTile,uA,uTime,uSheen,uWarm,uGround,uU,uLit; uniform vec3 uFlat; uniform vec2 uSize; uniform float uDpr;
in vec2 vUv; in vec2 vP; out vec4 o;
void main(){
  vec4 c=texture(uTex,vUv);
  if(uSheet>.5){ // a sheet that goes on past its picture: plain paper of the same colour
    vec2 d=abs(vUv-.5)-.5; float e=smoothstep(-.10,-.006,max(d.x,d.y));
    vec2 g=vP/uU; float n=.94+.07*noise(g*38.)+.05*noise(g*2.2);
    c=mix(c,vec4(uFlat*n,1.),e);
  }
  if(uTile>.5){ // and the water below the crests
    vec2 g=vP/uU; float n=.94+.07*noise(g*38.)+.05*noise(g*2.2); c=mix(c,vec4(uFlat*n,1.),smoothstep(.80,.96,vUv.y));
  }
  if(c.a<.003) discard;
  float s=texture(uShadow,vec3(gl_FragCoord.xy/(uSize*uDpr),uSlab)).r;
  vec3 r=c.rgb;
  float mx=max(r.r,.001), gold=smoothstep(.68,.76,r.g/mx)*(1.-smoothstep(.58,.72,r.b/mx))*smoothstep(.25,.5,mx/c.a);
  r*=mix(vec3(.47,.33,.34),vec3(1.),s);
  // the lamp stands at the upper left
  vec2 q=vP/uSize; r*=1.05-.16*q.x*q.x-.05*q.y;
  // light climbing from behind the water
  float up=max(0.,(uGround-vP.y)/uU); r+=r*vec3(1.,.42,.12)*uWarm*exp(-up*1.15);
  // a highlight that travels over the foil
  float band=(vP.x+vP.y*.55)/uU-uSheen; r+=c.a*gold*s*vec3(1.,.86,.58)*(.25*exp(-band*band*1.6)+.08*exp(-(band+1.15)*(band+1.15)*6.));
  r*=uLit;
  o=vec4(r,c.a)*uA; o.rgb+=(hash(gl_FragCoord.xy)-.5)/255.*o.a;
}`

/** The light box behind the round window, and every halo. */
const GLOW_FS = `${COMMON}
uniform vec4 uC; uniform float uKind,uTime; in vec2 vUv; out vec4 o;
void main(){
  vec2 p=vUv*2.-1.; float r=length(p);
  if(uKind<.5){ vec3 c=mix(vec3(1.,.82,.50),vec3(.985,.585,.25),smoothstep(0.,.92,r)); c=mix(c,vec3(.93,.44,.16),smoothstep(.75,1.4,r));
    c*=1.+.02*noise(p*24.); o=vec4(c*uC.rgb*uC.a,1.); }
  else { float g=pow(max(0.,1.-r),2.2); o=vec4(uC.rgb*uC.a*g,0.); }
  o.rgb+=(hash(gl_FragCoord.xy)-.5)/255.;
}`

/** Flecks of gold leaf in the air. */
const DUST_VS = `#version 300 es
uniform float uTime,uN,uDpr,uA; uniform vec2 uSize; out float vA; out float vS;
float h(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
void main(){
  float i=float(gl_VertexID); float a=h(i),b=h(i+50.),c=h(i+99.),d=h(i+151.);
  float t=uTime*(.010+.016*b)+c; float y=fract(t); float x=fract(a+.05*sin(uTime*.22*(.5+d)+c*20.)+.02*y);
  float f=smoothstep(0.,.10,y)*smoothstep(1.,.82,y); vS=d;
  float spin=abs(sin(uTime*(.7+2.2*b)+c*30.)); vA=f*uA*(.16+.84*pow(spin,6.));
  gl_Position=vec4(x*2.-1.,1.-y*2.,0,1); gl_PointSize=uDpr*(1.6+3.4*d*d)*(uSize.y>uSize.x?.85:1.);
}`
const DUST_FS = `#version 300 es
precision highp float; in float vA; in float vS; out vec4 o;
void main(){ vec2 p=gl_PointCoord*2.-1.; float r=max(abs(p.x)*(.8+.5*vS)+abs(p.y)*.55,length(p)*.8); float m=smoothstep(1.,.55,r); o=vec4(vec3(1.,.80,.42)*m*vA,0.); }`

/* ----------------------------------- easing --------------------------------- */

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const span = (t: number, at: number, d: number) => clamp((t - at) / d)
const out = (x: number) => 1 - Math.pow(1 - x, 4)
/** settles after going a little too far, the way stiff paper does */
const pop = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.2 * x) * Math.cos(7.6 * x) * (1 - x * x * x))
const mix = (a: number, b: number, k: number) => a + (b - a) * k

/* ------------------------------------ scene --------------------------------- */

type Draw = {
  name: string
  z: number
  /** position of the pivot in the world, the pivot in the piece's own units, scale and turn */
  x: number
  y: number
  px: number
  py: number
  sx: number
  sy: number
  rot: number
  slab: number
  warm: number
  lit?: number
  alpha?: number
  /** repeats across the whole width */
  tile?: number
  /** covers everything outside its picture */
  sheet?: [number, number, number]
  noCast?: boolean
}
type Glow = { x: number; y: number; r: number; c: [number, number, number]; a: number }

const LIGHT = { x: 0.6, y: -0.8, soft: 0.13 }
const CREST = -3.28
const SLABS = 21
/** the opening is over by then; a still picture shows this moment */
const SETTLED = 9

const link = (gl: WebGL2RenderingContext, vs: string, fs: string) => {
  const p = gl.createProgram()!
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p) ?? 'program')
  const at = new Map<string, WebGLUniformLocation | null>()
  return {
    p,
    u: (n: string) => {
      if (!at.has(n)) at.set(n, gl.getUniformLocation(p, n))
      return at.get(n)!
    },
  }
}

const picture = async (src: string) => {
  const im = new Image()
  im.src = src
  await im.decode()
  return im
}

export function startSpring(canvas: HTMLCanvasElement, o: Options): Spring {
  const ctx = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false })
  if (!ctx) throw new Error('no webgl2')
  const gl = ctx
  const piece = link(gl, VS, PIECE_FS)
  const cast = link(gl, VS, SHADOW_FS)
  const glow = link(gl, VS, GLOW_FS)
  const dust = link(gl, DUST_VS, DUST_FS)
  gl.bindVertexArray(gl.createVertexArray())
  const meta = o.art.meta
  const tex = new Map<string, WebGLTexture>()

  let dead = false
  let ready = false
  let visible = true
  let raf = 0
  let last = 0
  let clock = 0
  let title = o.title
  let titleAt = 2.9
  let w = 1
  let h = 1
  let dpr = 1
  let limit = 2
  let slow = 0
  // pointer, smoothed
  let mx = 0
  let my = 0
  let tx = 0
  let ty = 0
  // layout
  let U = 80
  let ox = 0
  let oy = 0
  let half = 9.6
  let topY = 5.4
  let botY = -5.4
  let tall = false
  let tb: [number, number, number, number] = [0, 0, 1, 1]

  let shadow: WebGLTexture | null = null
  let sw = 1
  let sh = 1
  const fbo = gl.createFramebuffer()

  const measure = () => {
    const r = canvas.getBoundingClientRect()
    w = Math.max(1, r.width)
    h = Math.max(1, r.height)
    dpr = Math.min(window.devicePixelRatio || 1, limit, Math.sqrt(5.2e6 / (w * h)))
    const W = Math.round(w * dpr)
    const H = Math.round(h * dpr)
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
    }
    const nw = Math.max(1, Math.round(w * Math.min(dpr, 1.5) * 0.3))
    const nh = Math.max(1, Math.round(h * Math.min(dpr, 1.5) * 0.3))
    if (nw !== sw || nh !== sh || !shadow) {
      sw = nw
      sh = nh
      gl.deleteTexture(shadow)
      shadow = gl.createTexture()
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, shadow)
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.R8, sw, sh, SLABS)
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v)
      gl.activeTexture(gl.TEXTURE0)
    }
    const b = o.boxes()
    tb = b.title
    const room = b.front
    tall = w / h < 0.95
    // wide: the picture fills the height above the words; tall: the round window fills the width
    U = tall ? Math.min(w / 7.1, room / 9.3) : Math.min(room / 8.62, w / 13.4)
    ox = w / 2
    oy = room + CREST * U
    half = w / 2 / U
    topY = oy / U
    botY = -(h - oy) / U
  }

  /* ---------- where everything is at time t ---------- */

  const compose = (t: number) => {
    const D: Draw[] = []
    const G: [number, Glow][] = []
    const add = (name: string, d: Partial<Draw> & { slab: number }) => {
      const m = meta[name]
      const a = m.anchor ?? [(m.b[0] + m.b[2]) / 2, m.b[1]]
      D.push({ name, z: m.z, x: a[0], y: a[1], px: a[0], py: a[1], sx: 1, sy: 1, rot: 0, warm: 0, ...d })
    }
    const k = half / 9.6
    const s = tall ? 0.6 : Math.min(1, 0.55 + 0.45 * k)
    /** landmarks move outward with the screen; on a phone they stand close beside the gate */
    const spread = (x: number) => (tall ? x : x * (k > 1 ? 1 + (k - 1) * 0.62 : k))
    const ground = -2.15
    const breathe = (p: number, sp = 0.5) => Math.sin(t * sp + p)

    // the round window opens
    const open = (at: number) => mix(0.02, 1, out(span(t, at, 1.9)))
    const c = { px: 0, py: 1.62, x: 0, y: 1.62 }
    const rings: [string, number][] = [
      ['ring0', 0.5],
      ['ring1', 0.36],
      ['ring2', 0.2],
      ['sky3', 0],
    ]
    rings.forEach(([n, at], slab) => {
      const q = open(at)
      add(n, { ...c, slab, sheet: meta[n].flat, sx: q, sy: q, rot: (1 - q) * (slab % 2 ? 0.5 : -0.5) })
    })

    // clouds far off
    const drift = (x: number, y: number, n: string, sc: number, f: number, p: number, at: number) => {
      const q = out(span(t, at, 2.2))
      add(n, { slab: 4, x: x + Math.sign(x) * (1 - q) * (half + 3) + 0.22 * breathe(p, 0.21), y: y + 0.05 * breathe(p * 2, 0.4), sx: sc * f, sy: sc })
    }
    if (tall) {
      drift(-2.5, topY - 1.75, 'cloud1', 0.8, 1, 0, 1.7)
      drift(2.45, topY - 2.35, 'cloud2', 0.8, -1, 2, 1.9)
      drift(-3.15, 0.9, 'cloud2', 0.6, 1, 1, 2)
    } else {
      drift(spread(-6.3), 2.75, 'cloud0', 1, 1, 0, 1.6)
      drift(spread(6.0), 3.75 + 0.15 * (k - 1), 'cloud2', 0.92, -1, 2, 1.8)
      drift(-3.55, 4.25, 'cloud1', 0.68, 1, 3, 1.9)
      drift(3.35, 0.3, 'cloud1', 0.65, -1, 4, 2)
      drift(-3.45, 0.95, 'cloud2', 0.62, 1, 1, 2.1)
    }

    // the two cities stand up like the pages of a pop-up book
    const stand = (n: string, slab: number, x: number, at: number, sc: number, y = ground, warm = 0.4) => {
      const q = pop(span(t, at, 1.5))
      const m = meta[n]
      const cx = (m.b[0] + m.b[2]) / 2
      if (q > 0.001) add(n, { slab, x, y, px: n === 'liberty' ? 8.45 : cx, py: m.b[1] + 0.06, sx: sc, sy: sc * q, warm })
    }
    const strip = (n: string, slab: number, x: number, px: number, at: number, sc: number, warm: number) => {
      const q = pop(span(t, at, 1.5))
      if (q > 0.001) add(n, { slab, x, y: ground, px, py: ground, sx: sc, sy: sc * q, warm })
    }
    if (tall) {
      strip('nyfar', 5, 1.2, 3.1, 1.1, 0.62, 0.25)
      strip('xafar', 5, -1.35, -2.5, 1.1, 0.75, 0.25)
      stand('wtc', 6, 3.02, 1.5, 0.62)
      stand('empire', 6, 2.36, 1.35, 0.64)
      stand('pagoda', 6, -2.62, 1.35, 0.66)
      stand('bridge', 8, 3.0, 1.7, 0.5, ground - 0.2, 0.4)
      stand('bell', 7, -3.02, 1.6, 0.52, ground - 0.05)
      stand('liberty', 9, 3.02, 1.8, 0.5, ground - 0.25, 0.3)
    } else {
      strip('nyfar', 5, spread(3.1), 3.1, 1.1, k > 1 ? 1 + (k - 1) * 0.5 : k, 0.25)
      strip('xafar', 5, spread(-2.5), -2.5, 1.1, k > 1 ? 1 + (k - 1) * 0.5 : k, 0.25)
      strip('nymid', 6, spread(9.45), 9.45, 1.4, 1, 0.5)
      strip('wall', 6, spread(-9.0), -9.0, 1.4, 1.12, 0.5)
      stand('chrysler', 6, spread(4.32), 1.3, s)
      stand('empire', 6, spread(5.62), 1.4, s)
      stand('wtc', 6, spread(7.02), 1.5, s)
      stand('pagoda', 6, spread(-5.55), 1.35, s)
      stand('bell', 7, spread(-7.95), 1.5, s, ground - 0.1)
      stand('bridge', 8, spread(4.85), 1.6, s, ground - 0.45, 0.4)
      stand('liberty', 9, spread(8.5), 1.7, s, ground - 0.55, 0.3)
    }

    // cranes cross the window, west to east
    /** climb: they gain height all the way, so that they pass over the ram's horn and not behind its face */
    const fly = (p: number, y0: number, rise: number, sc: number, dur: number, at: number, climb = 0) => {
      const u = ((t - at) / dur + p) % 1
      if (t < at || u < 0) return
      const reach = Math.min(half + 1.4, 11)
      const x = mix(-reach, reach, u)
      const y = y0 + climb * (x - 1.3) + rise * Math.sin(u * Math.PI) + 0.1 * breathe(p * 9, 1.1)
      const slope = Math.atan2(rise * Math.PI * Math.cos(u * Math.PI) + climb * 2 * reach, 2 * reach)
      const beat = Math.sin(t * 2.5 + p * 20)
      const wing = 0.62 + 0.42 * beat
      const g = { slab: 10, x, y: y + 0.03 * beat, rot: 0.16 + slope, sx: sc, sy: sc }
      const turn = (n: string, f: number, dz: number) => add(n, { ...g, px: 0.1, py: 0.05, x: g.x + sc * (0.1 * Math.cos(g.rot) - 0.05 * Math.sin(g.rot)), y: g.y + sc * (0.1 * Math.sin(g.rot) + 0.05 * Math.cos(g.rot)), sy: sc * f, z: -0.1 + dz })
      turn('wingfar', wing * 0.92, -0.02)
      add('crane', g)
      turn('wing', wing, 0.05)
    }
    const cs = tall ? 0.62 : 0.76
    fly(0.3, tall ? 4.45 : 4.2, 0.35, cs, 44, 2.6, 0.27)
    fly(0.225, tall ? 4.35 : 4.1, 0.35, cs * 0.74, 44, 2.6, 0.27)
    fly(0.80, tall ? 1.2 : 0.55, 0.8, cs * 0.66, 44, 2.6)

    // the gate, then the ram on its cloud
    const gq = pop(span(t, 1.55, 1.5))
    const gs = tall ? 0.86 : 1
    if (gq > 0.001) add('gate', { slab: 11, x: 0, y: -1.93 + (tall ? 0.16 : 0), px: 0, py: -1.93, sx: gs, sy: gs * gq, z: 0.62, warm: 0.12 })
    const rq = span(t, 2.15, 1.7)
    const jump = pop(rq)
    const lift = 0.035 * breathe(0, 0.9)
    if (rq > 0) add('ram', { slab: 12, x: 0, y: mix(-5.4, -0.32, jump) + lift, px: 0, py: -0.32, z: 0.46, rot: (1 - jump) * -0.12, lit: 1.05 })
    const fq = out(span(t, 1.9, 1.5))
    if (fq > 0) add('feet', { slab: 13, x: 0.06 * breathe(2, 0.5), y: -0.45 + lift * 0.6 - (1 - fq) * 1.6, px: 0, py: -0.45, sx: mix(0.3, 1, fq) * (tall ? 0.92 : 1), sy: mix(0.3, 1, fq) * (tall ? 0.92 : 1) })

    // lanterns swing on their cords
    const lamp = (x: number, drop: number, r: number, z: number, p: number, at: number) => {
      const q = span(t, at, 2.4)
      if (q <= 0) return
      const y = topY + 2.6 - (drop + 2.6) * pop(q)
      const len = topY + 0.4 - y
      const a = (0.045 * breathe(p, 0.9) + 0.02 * breathe(p * 3, 1.7)) * 1 + Math.exp(-(t - at) * 0.9) * 0.28 * Math.sin((t - at) * 2.6 + p)
      const X = x + Math.sin(a) * len
      const Y = topY + 0.4 - Math.cos(a) * len
      const on = span(t, at + 0.9, 0.9)
      add('lantern', { slab: 14, x: X, y: Y, rot: a, sx: r, sy: r, z, lit: mix(0.72, 1.06 + 0.03 * breathe(p * 5, 3.1), on) })
      G.push([z + 0.01, { x: X, y: Y, r: 1.75 * r, c: [1, 0.36, 0.1], a: 0.42 * on * (1 + 0.05 * breathe(p * 7, 2.7)) }])
    }
    const edge = half
    if (tall) {
      lamp(-edge + 0.62, 2.55, 0.62, 1.2, 0, 2.2)
      lamp(edge - 0.55, 3.05, 0.56, 1.2, 2, 2.4)
    } else {
      const e = Math.min(edge, 12.5)
      lamp(-e + 1.42, 2.35, 0.98, 1.2, 0, 2.2)
      lamp(-e + 0.5, 3.55, 0.74, 0.95, 1.3, 2.35)
      lamp(e - 0.95, 2.15, 0.94, 1.2, 2, 2.3)
      lamp(e - 0.12, 3.35, 0.7, 0.95, 3.1, 2.45)
    }

    // water, four sheets, each on its own swell
    const seas: [string, number, number, number, number][] = [
      ['sea0', 15, 0.42, 1, 0.5],
      ['sea1', 16, 0.5, -1, 0.34],
      ['sea2', 17, 0.58, 1, 0.2],
      ['front', 18, 0.3, -1, 0],
    ]
    seas.forEach(([n, slab, at, dir, warm], i) => {
      const q = out(span(t, at, 1.7))
      const m = meta[n]
      add(n, { slab, x: 0, px: 0, y: m.b[3] - (1 - q) * 5 + 0.022 * breathe(i * 1.7, 0.7), py: m.b[3], tile: dir * (0.16 * breathe(i * 1.3, 0.33) + t * 0.018 * (i < 3 ? 1 : 0.4)) + i * 0.37, warm: warm * 0.25 })
    })

    // title: raised letters on the nearest water
    const tq = span(t, titleAt, 1.6)
    const m = meta[title]
    if (tq > 0 && m) {
      const bw = m.b[2] - m.b[0] - 0.12
      const bh = m.b[3] - m.b[1] - 0.12
      const sc = Math.min(tb[2] / bw, tb[3] / bh) / U
      const e = pop(tq)
      const cx = (m.b[0] + m.b[2]) / 2
      const cy = (m.b[1] + m.b[3]) / 2
      add(title, { slab: 19, x: (tb[0] + tb[2] / 2 - ox) / U, y: (oy - tb[1] - tb[3] / 2) / U - (1 - e) * 1.2, px: cx, py: cy, sx: sc, sy: sc, z: 2.36, alpha: clamp(tq * 5) })
    }

    // branches and flowers keep to the corners
    const bs = tall ? 0.52 : Math.min(1, 0.5 + 0.5 * k)
    for (const [n, d] of [
      ['branchL', -1],
      ['branchR', 1],
    ] as const) {
      const q = out(span(t, 2, 2))
      add(n, { slab: 20, x: d * (edge + 0.05 + (1 - q) * 8), px: d * 10.4, y: topY - (tall ? 1.35 : 0.98) + (1 - q) * 1.2, py: 5.2, sx: bs, sy: bs, rot: d * (0.012 * breathe(d, 0.6) + (1 - q) * 0.25), lit: 1.1 })
    }
    const fs = tall ? 0.56 : Math.min(1.06, 0.5 + 0.5 * k)
    for (const [n, d, at] of [
      ['flowL', -1, 2.5],
      ['flowR', 1, 2.65],
    ] as const) {
      const q = pop(span(t, at, 1.8))
      if (q <= 0.001) continue
      add(n, { slab: 19, x: d * (edge - (tall ? 0.2 : 0.55)), px: d * 9.0, y: botY + (tall ? 0.42 : 0.55), py: -4.95, sx: fs * q, sy: fs * q, rot: d * (0.014 * breathe(d * 2, 0.55) + (1 - q) * 0.7), z: 2.6, lit: 1.1 })
    }

    // light: the window, the arches of the gate, the torch
    const on = span(t, 0.7, 1.8)
    G.push([-1.0, { x: 0, y: 1.62, r: 6.4, c: [1, 0.46, 0.13], a: 0.25 * on * (1 + 0.05 * breathe(0, 0.6)) }])
    if (gq > 0.001) G.push([0.63, { x: 0, y: -1.55, r: 2.4 * gs, c: [1, 0.55, 0.16], a: 0.20 * span(t, 2.6, 1) }])
    const L = D.find((d) => d.name === 'liberty')
    if (L) G.push([-0.05, { x: L.x + (8.0 - L.px) * L.sx, y: L.y + (1.55 - L.py) * L.sy, r: 0.6 * L.sx, c: [1, 0.66, 0.24], a: 0.55 * span(t, 3.2, 0.8) }])

    // a few petals on the wind
    const np = tall ? 9 : 14
    for (let i = 0; i < np; i++) {
      const a = (Math.sin(i * 91.7) * 43758.5) % 1
      const r1 = Math.abs(a)
      const r2 = Math.abs((Math.sin(i * 37.3 + 2) * 9631.7) % 1)
      const r3 = Math.abs((Math.sin(i * 17.9 + 5) * 2719.3) % 1)
      const life = 13 + 9 * r2
      const u = (((t - 3) / life + r1) % 1 + 1) % 1
      if (t < 3) continue
      const x = mix(-half * 1.05, half * 1.05, r3) + u * 2.4 + 0.5 * Math.sin(t * 0.7 + i)
      const y = mix(topY + 0.5, botY - 0.5, u) + 0.18 * Math.sin(t * 1.3 + i * 2)
      const spin = t * (0.6 + r2) + i
      add('petal', { slab: 19, x, y, px: 0, py: 0.1, sx: (0.55 + 0.4 * r1) * Math.cos(spin * 1.3), sy: 0.55 + 0.4 * r1, rot: spin, z: 2.75 + r2 * 0.4, alpha: span(t, 3 + r1 * 3, 1.5) })
    }
    D.sort((a, b) => a.z - b.z)
    G.sort((a, b) => a[0] - b[0])
    return { D, G }
  }

  /* ---------- drawing ---------- */

  let camX = 0
  let camY = 0
  let lx = LIGHT.x
  let ly = LIGHT.y

  /** the piece's rectangle and picture, then its place on screen; far sheets move less than near ones */
  const placeOn = (pr: ReturnType<typeof link>, d: Draw, dx: number, dy: number, pad = 0) => {
    const m = meta[d.name]
    const par = (d.z + 0.4) * 0.16
    const X = ox + (d.x - camX * par) * U + dx
    const Y = oy - (d.y - camY * par) * U + dy
    const co = Math.cos(d.rot)
    const si = Math.sin(d.rot)
    let [x0, y0, x1, y1] = m.b
    let u0 = 0
    let v0 = 1
    let du = 1
    let dv = -1
    if (d.tile !== undefined && m.tile) {
      const reach = half + 1.5
      u0 = (-reach - d.tile - m.b[0]) / m.tile
      du = (2 * reach) / m.tile
      x0 = -reach
      x1 = reach
      const deep = Math.min(y0, botY - 1)
      const tall1 = y1 - y0
      const over = pad / tall1
      v0 = (y1 - deep) / tall1
      dv = -v0 - over
      y0 = deep
      y1 += pad
    } else if (d.sheet) {
      // stretched to cover the screen however small the opening still is
      const reach = (half + topY - botY + 8) / Math.max(0.02, d.sx)
      const cx = (x0 + x1) / 2
      const cy = (y0 + y1) / 2
      u0 = (cx - reach - x0) / (x1 - x0)
      du = (2 * reach) / (x1 - x0)
      v0 = 1 + (reach - (cy - y0)) / (y1 - y0)
      dv = (-2 * reach) / (y1 - y0)
      x0 = cx - reach
      x1 = cx + reach
      y0 = cy - reach
      y1 = cy + reach
    } else if (pad) {
      const px = pad / (x1 - x0)
      const py = pad / (y1 - y0)
      u0 = -px
      du = 1 + 2 * px
      v0 = 1 + py
      dv = -1 - 2 * py
      x0 -= pad
      x1 += pad
      y0 -= pad
      y1 += pad
    }
    gl.uniform4f(pr.u('uRect'), x0 - d.px, y0 - d.py, x1 - x0, y1 - y0)
    gl.uniform4f(pr.u('uUv'), u0, v0, du, dv)
    gl.uniform4f(pr.u('uM'), co * d.sx * U, -si * d.sx * U, -si * d.sy * U, -co * d.sy * U)
    gl.uniform2f(pr.u('uT'), X, Y)
    gl.uniform2f(pr.u('uShift'), 0, 0)
    gl.uniform2f(pr.u('uSize'), w, h)
  }

  const draw = (t: number) => {
    const { D, G } = compose(t)
    // the lamp and the eye wander a little by themselves, and follow the mouse
    camX = tx * 1.0 + 0.3 * Math.sin(t * 0.23)
    camY = -ty * 0.55 + 0.15 * Math.sin(t * 0.31)
    lx = LIGHT.x - tx * 0.42 + 0.12 * Math.sin(t * 0.27)
    ly = LIGHT.y + ty * 0.22 + 0.06 * Math.sin(t * 0.19)
    const sheen = ((t - 3.4) % 8.5) * 6.2 - half * 1.15 - 1 + tx * 1.5

    // 1. shadows, one small picture for every depth
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
    gl.viewport(0, 0, sw, sh)
    gl.useProgram(cast.p)
    gl.uniform1i(cast.u('uTex'), 0)
    gl.enable(gl.BLEND)
    gl.blendEquation(gl.MIN)
    gl.blendFunc(gl.ONE, gl.ONE)
    const back: number[] = Array(SLABS).fill(9)
    for (const d of D) back[d.slab] = Math.min(back[d.slab], d.z)
    for (let i = 0; i < SLABS; i++) {
      if (back[i] === 9) continue
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, shadow, 0, i)
      gl.clearColor(1, 1, 1, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      for (const d of D) {
        if (d.slab === i || d.z <= back[i] || d.noCast) continue
        const dz = Math.min(d.z - back[i], 3.4)
        const m = meta[d.name]
        const soft = LIGHT.soft * dz + 0.012
        const size = Math.max(0.05, Math.abs(d.sx))
        gl.bindTexture(gl.TEXTURE_2D, tex.get(d.name)!)
        placeOn(cast, d, lx * dz * U, -ly * dz * U, (soft * 1.6) / size)
        gl.uniform1f(cast.u('uLod'), Math.max(0, Math.log2(((soft * 0.3) / size) * (m.w / (m.b[2] - m.b[0])))))
        gl.uniform2f(cast.u('uR'), (soft * 1.5) / size / (m.b[2] - m.b[0]), (soft * 1.5) / size / (m.b[3] - m.b[1]))
        gl.uniform1f(cast.u('uTile'), d.tile !== undefined ? 1 : 0)
        gl.uniform1f(cast.u('uSheet'), d.sheet ? 1 : 0)
        gl.uniform1f(cast.u('uA'), (d.alpha ?? 1) * (d.name === 'petal' ? 0.5 : 1))
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.blendEquation(gl.FUNC_ADD)

    // 2. the light box
    const halo = (g: Glow, z: number, kind: number) => {
      gl.useProgram(glow.p)
      const par = (z + 0.4) * 0.16
      gl.uniform4f(glow.u('uRect'), -1, -1, 2, 2)
      gl.uniform4f(glow.u('uUv'), 0, 0, 1, 1)
      gl.uniform4f(glow.u('uM'), g.r * U, 0, 0, -g.r * U)
      gl.uniform2f(glow.u('uT'), ox + (g.x - camX * par) * U, oy - (g.y - camY * par) * U)
      gl.uniform2f(glow.u('uShift'), 0, 0)
      gl.uniform2f(glow.u('uSize'), w, h)
      gl.uniform4f(glow.u('uC'), g.c[0], g.c[1], g.c[2], g.a)
      gl.uniform1f(glow.u('uKind'), kind)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.disable(gl.BLEND)
    gl.clearColor(0.3, 0.02, 0.03, 1)
    gl.clear(gl.COLOR_BUFFER_BIT)
    const lamp = out(span(t, 0.5, 2.2))
    halo({ x: 0, y: 1.62, r: 3.3, c: [mix(0.72, 1, lamp), mix(0.3, 1, lamp), mix(0.16, 1, lamp)], a: 1 + 0.015 * Math.sin(t * 0.8) }, -3.4, 0)
    gl.enable(gl.BLEND)

    // 3. the sheets, back to front, with the halos between them
    let gi = 0
    for (const d of D) {
      while (gi < G.length && G[gi][0] <= d.z) {
        gl.blendFunc(gl.ONE, gl.ONE)
        if (G[gi][1].a > 0) halo(G[gi][1], G[gi][0], 1)
        gi++
      }
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
      gl.useProgram(piece.p)
      gl.bindTexture(gl.TEXTURE_2D, tex.get(d.name)!)
      placeOn(piece, d, 0, 0)
      gl.uniform1i(piece.u('uTex'), 0)
      gl.uniform1i(piece.u('uShadow'), 1)
      gl.uniform1f(piece.u('uSlab'), d.slab)
      gl.uniform1f(piece.u('uSheet'), d.sheet ? 1 : 0)
      gl.uniform1f(piece.u('uTile'), d.tile !== undefined ? 1 : 0)
      const flat = d.sheet ?? meta[d.name].flat
      if (flat) gl.uniform3f(piece.u('uFlat'), ...flat)
      gl.uniform1f(piece.u('uA'), d.alpha ?? 1)
      gl.uniform1f(piece.u('uSheen'), sheen)
      gl.uniform1f(piece.u('uWarm'), d.warm * out(span(t, 2, 2)))
      gl.uniform1f(piece.u('uGround'), oy + 2.0 * U)
      gl.uniform1f(piece.u('uU'), U)
      gl.uniform1f(piece.u('uLit'), d.lit ?? 1)
      gl.uniform1f(piece.u('uDpr'), dpr)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.blendFunc(gl.ONE, gl.ONE)
    while (gi < G.length) {
      halo(G[gi][1], G[gi][0], 1)
      gi++
    }

    // 4. gold in the air
    gl.useProgram(dust.p)
    gl.uniform1f(dust.u('uTime'), t)
    gl.uniform1f(dust.u('uDpr'), dpr * Math.max(1, U / 70))
    gl.uniform1f(dust.u('uA'), 0.85 * span(t, 2.4, 2))
    gl.uniform2f(dust.u('uSize'), w, h)
    gl.drawArrays(gl.POINTS, 0, tall ? 46 : 80)
  }

  /* ---------- running ---------- */

  const loop = (now: number) => {
    if (dead) return
    const dt = last ? (now - last) / 1000 : 0.016
    clock += Math.min(0.05, dt)
    last = now
    tx += (mx - tx) * 0.05
    ty += (my - ty) * 0.05
    draw(clock)
    // a slow machine gets fewer pixels rather than fewer frames
    if (dt < 0.2) slow = slow * 0.95 + (dt > 0.024 ? 1 : 0) * 0.05
    if (slow > 0.7 && clock > 1 && limit > 1) {
      limit = Math.max(1, limit - 0.5)
      slow = 0
      measure()
    }
    if (visible) raf = requestAnimationFrame(loop)
  }
  const refresh = () => {
    if (dead) return
    measure()
    if (ready && o.still) draw(SETTLED)
  }

  const load = async () => {
    measure()
    const names = Object.keys(o.art.src)
    const pics = await Promise.all(names.map((n) => picture(o.art.src[n])))
    if (dead) return
    gl.activeTexture(gl.TEXTURE0)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    names.forEach((n, i) => {
      const q = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, q)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pics[i])
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, meta[n].tile ? gl.REPEAT : gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      tex.set(n, q)
    })
    ready = true
    if (o.still) draw(SETTLED)
    else raf = requestAnimationFrame(loop)
    o.onReady()
  }
  load().catch(() => canvas.dispatchEvent(new Event('scenefailed')))

  const ro = new ResizeObserver(refresh)
  ro.observe(canvas)
  const io = new IntersectionObserver(([e]) => {
    const was = visible
    visible = e.isIntersecting
    if (visible && !was && ready && !o.still && !dead) {
      last = 0
      raf = requestAnimationFrame(loop)
    }
  })
  io.observe(canvas)
  const move = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    mx = (e.clientX / w) * 2 - 1
    my = (e.clientY / h) * 2 - 1
  }
  window.addEventListener('pointermove', move, { passive: true })

  return {
    refresh,
    seek: (t, shot) => {
      cancelAnimationFrame(raf)
      visible = false
      measure()
      if (shot) {
        tall = false
        U = shot.unit
        ox = w / 2 - shot.x * U
        oy = h / 2 + shot.y * U
        half = shot.half
        topY = shot.top
        botY = shot.bottom
      }
      if (ready) draw(t)
    },
    setTitle: (n, at = titleAt) => {
      title = n
      titleAt = at
      refresh()
    },
    destroy: () => {
      dead = true
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      window.removeEventListener('pointermove', move)
    },
  }
}
