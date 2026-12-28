/**
 * The night over the gate on /2027/: sky, Lower Manhattan, fireworks. Plain WebGL, no library.
 *
 * The city is a rendering made offline from real building footprints and heights, looking east across the
 * Hudson. It comes in three pictures: the buildings themselves, their lamps (so they can come on block by block),
 * and how much each wall faces left and right (so a burst lights the walls that face it).
 *
 * "Units" are the pixels of the gate photograph at 2000 wide; the wall's top edge is row 320.
 */

export type SceneImages = { city: string; lights: string; faces: string }
type Options = { stage: HTMLElement; still: boolean; images: (pxPerUnit: number) => SceneImages; onReady: () => void; onLight: (rgb: [number, number, number]) => void }
export type Scene = { tap: (x: number, y: number) => void; destroy: () => void }

const CITY_TOP = -240
const CITY_H = 620
const WALL = 320
const TOWER_X = 1368 // One World Trade Center

const NOISE = `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
vec3 tone(vec3 c){ return pow(1.-exp(-2.*c),vec3(1./2.2)); }
`

const QUAD_VS = `
attribute vec2 a; uniform vec4 uRect; uniform vec2 uSize; varying vec2 vP; varying vec2 vUv;
void main(){ vUv=a; vP=uRect.xy+a*uRect.zw; gl_Position=vec4(vP/uSize*vec2(2,-2)+vec2(-1,1),0,1); }`

const SKY_FS = `
precision highp float; varying vec2 vP;
uniform float uHorizon,uUnit,uTime,uTower; uniform vec4 uB[8]; uniform vec3 uC[8];
${NOISE}
void main(){
  float up=(uHorizon-vP.y)/uUnit, x=(vP.x-uTower)/uUnit;
  float t=clamp(1.-up/745.,0.,1.);
  vec3 c=mix(vec3(.0022,.0050,.0165),vec3(.0105,.0290,.0920),pow(t,1.6));
  float low=exp(-max(up,0.)/80.); c+=vec3(.0875,.0525,.0420)*low*(.35+.65*exp(-x*x/810000.));
  // thin high cloud, lit a little by the city and a lot by the fireworks
  vec2 q=vec2(x/430.+uTime*.004,up/105.);
  float n=noise(q)*.5+noise(q*2.1+7.)*.27+noise(q*4.3+19.)*.15+noise(q*8.7+31.)*.08;
  float cloud=smoothstep(.46,.86,n)*smoothstep(20.,160.,up)*(1.-smoothstep(420.,820.,up)*.7);
  c+=vec3(.015,.018,.032)*cloud*(.4+t);
  // stars
  vec2 g=floor(vP/13.), f=fract(vP/13.)-.5; float h=hash(g+3.); vec2 o=(vec2(hash(g+11.),hash(g+23.))-.5)*.7;
  float s=pow(h,34.)*exp(-dot(f-o,f-o)*mix(900.,420.,h))*(.65+.35*sin(uTime*(.8+h*2.)+h*80.));
  c+=vec3(.80,.88,1.)*s*.9*(1.-t*t)*(1.-cloud*.8);
  for(int i=0;i<8;i++){ vec2 d=(vP-uB[i].xy)/max(uB[i].w,1.); float r=dot(d,d); c+=uC[i]*uB[i].z*(.050/(1.+r*6.)+.080*cloud/(1.+r*1.5)+.0045/(1.+r*.4)); }
  gl_FragColor=vec4(tone(c)+(hash(vP+fract(uTime))-.5)/255.,1.);
}`

const CITY_FS = `
precision highp float; varying vec2 vUv; varying vec2 vP;
uniform sampler2D uCity,uLights,uFaces; uniform float uReveal,uTime,uUnit; uniform vec4 uB[8]; uniform vec3 uC[8];
${NOISE}
void main(){
  vec4 b=texture2D(uCity,vUv); vec3 l=pow(texture2D(uLights,vUv).rgb,vec3(2.2))*2.5;
  vec2 cell=floor(vUv*vec2(330.,118.)); float h=hash(cell+5.), hb=hash(floor(vUv*vec2(58.,1.))+9.);
  // lamps come on from the streets upward, some houses sooner than others; later a few go out and come back
  float at=.12+.34*h+.26*hb+.28*(1.-vUv.y); float on=smoothstep(at,at+.05,uReveal);
  float slot=floor(uTime*.12+h*9.); on*=1.-.75*step(.972,hash(cell+slot*1.7))*step(1.,uReveal)*step(.38,vUv.y);
  // the glow around the lamps, out in the air, comes up evenly; only the walls light window by window
  on=mix(smoothstep(.25,1.,uReveal),on,smoothstep(.55,.95,b.a));
  if(vUv.y<.375) on=smoothstep(.80,.92,uReveal-(.375-vUv.y)*.2);
  vec3 c=pow(b.rgb,vec3(2.2))*b.a+l*on;
  vec2 f=texture2D(uFaces,vUv).rg;
  for(int i=0;i<8;i++){ vec2 d=vP-uB[i].xy; float r=uB[i].w; float side=smoothstep(-.6*r,.6*r,d.x); c+=uC[i]*uB[i].z*mix(f.g,f.r,side)*.115/(1.+dot(d,d)/(r*r*2.6)); }
  // red aircraft lights on the tallest roofs
  vec2 u=vUv*vec2(2000.,620.)+vec2(0.,-240.); vec2 m[5]; m[0]=vec2(911.,160.); m[1]=vec2(1186.,129.); m[2]=vec2(1546.,63.); m[3]=vec2(1621.,71.); m[4]=vec2(1766.,151.);
  float px=max(1.,.9/uUnit);
  for(int i=0;i<5;i++){ vec2 d=(u-m[i])/px; float r=dot(d,d); float k=.25+.75*smoothstep(.55,.95,sin(uTime*1.9+float(i)*2.1)); c+=vec3(1.,.09,.05)*step(.7,uReveal)*k*(1.5*exp(-r*.55)+.10*exp(-r*.035)); }
  gl_FragColor=vec4(tone(c),b.a);
}`

/** Every spark is a closed formula of time, so there is nothing to simulate: burst, drag, gravity, tail. */
const FIRE_VS = `
attribute vec4 aDir; attribute vec3 aSeed; // unit direction + speed spread; tail index 0..1, random, particle number 0..1
uniform vec2 uSize,uAt,uFrom; uniform float uR,uT,uK,uG,uLife,uTail,uGlit,uDpr,uGrain,uRise; uniform vec3 uA,uZ; varying vec3 vC;
float hash1(float n){ return fract(sin(n)*43758.5453); }
void main(){
  float t=uT-aSeed.x*uTail; vec2 p; float b,size;
  if(uT<0.){ // the shell on its way up
    float k=clamp(1.+(uT-aSeed.x*.16)/uRise,0.,1.); float e=1.-(1.-k)*(1.-k);
    p=mix(uFrom,uAt,e)+vec2(sin(k*26.+aSeed.z*6.)*uR*.006+(aSeed.y-.5)*uR*.02*aSeed.x,0.);
    b=step(aSeed.z,.02)*(1.-aSeed.x)*.55*step(.001,k); size=1.7; vC=vec3(1.,.74,.42)*b;
  } else {
    vec3 d=aDir.xyz; float sp=mix(.90,1.03,aDir.w), life=uLife*mix(.72,1.,aSeed.y);
    float q=(1.-exp(-uK*max(t,0.)));
    p=uAt+vec2(d.x,-d.y)*uR*sp*q*(1.+.10*d.z)+vec2(0.,uG*uR*(max(t,0.)-q/uK)/uK);
    float age=t/life; b=step(0.,t)*(1.-smoothstep(.42,1.,age))*pow(1.-aSeed.x,1.45);
    float tw=hash1(aSeed.z*917.+floor(uT*17.+aSeed.y*9.)); b*=mix(1.,.25+1.5*step(.55,tw),uGlit*smoothstep(.25,.6,age));
    b*=.80+.35*d.z;
    vec3 c=mix(uA,uZ,smoothstep(.22,.58,uT/uLife)); c=mix(c,vec3(1.,.96,.88),exp(-uT*7.)*.6+.35*step(aSeed.x,.02)*(1.-smoothstep(0.,.5,age)));
    vC=c*b*(.62+.55*exp(-uT*3.)-.42*exp(-uT*11.)); size=mix(2.5,1.25,aSeed.x)*(1.+.25*d.z);
  }
  gl_PointSize=b<.004?0.:max(size*uGrain,1.)*uDpr*2.6;
  gl_Position=b<.004?vec4(2.,2.,2.,1.):vec4(p/uSize*vec2(2,-2)+vec2(-1,1),0,1);
}`
const FIRE_FS = `
precision mediump float; varying vec3 vC;
void main(){ vec2 d=gl_PointCoord-.5; float r=dot(d,d); gl_FragColor=vec4(vC*(.62*exp(-r*44.)+.055*exp(-r*12.))*step(r,.25),0.); }`

type RGB = [number, number, number]
const GOLD: RGB = [1, 0.62, 0.22]
const CHAMPAGNE: RGB = [1, 0.8, 0.52]
const RED: RGB = [1, 0.2, 0.12]
const ICE: RGB = [0.3, 0.62, 1]
const JADE: RGB = [0.25, 0.95, 0.6]
const ROSE: RGB = [1, 0.36, 0.5]

/** drag, gravity, life, tail length in seconds, glitter */
type Kind = { k: number; g: number; life: number; tail: number; glit: number; size: number }
const KINDS: Record<'peony' | 'willow' | 'mum', Kind> = {
  peony: { k: 2.7, g: 0.34, life: 1.9, tail: 0.16, glit: 0, size: 1 },
  willow: { k: 1.75, g: 0.46, life: 3.9, tail: 0.95, glit: 1, size: 1.18 },
  mum: { k: 2.3, g: 0.32, life: 2.5, tail: 0.5, glit: 0.5, size: 1.08 },
}
type KindName = keyof typeof KINDS
const PAIRS: Record<KindName, [RGB, RGB][]> = {
  peony: [[GOLD, RED], [CHAMPAGNE, ICE], [RED, GOLD], [ICE, CHAMPAGNE], [ROSE, CHAMPAGNE]],
  willow: [[CHAMPAGNE, GOLD], [GOLD, GOLD]],
  mum: [[RED, GOLD], [GOLD, JADE], [ICE, ROSE], [CHAMPAGNE, RED]],
}
type Burst = { x: number; y: number; fx: number; fy: number; r: number; at: number; kind: Kind; a: RGB; z: RGB; loud: number }

const RISE = 1.15
const PARTICLES = 240
const TAIL = 40

function program(gl: WebGLRenderingContext, vs: string, fs: string) {
  const p = gl.createProgram()!
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    gl.attachShader(p, s)
  }
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link')
  const cache = new Map<string, WebGLUniformLocation | null>()
  return {
    p,
    u: (n: string) => {
      if (!cache.has(n)) cache.set(n, gl.getUniformLocation(p, n))
      return cache.get(n)!
    },
  }
}

const picture = (src: string) =>
  new Promise<HTMLImageElement>((ok, no) => {
    const im = new Image()
    im.onload = () => ok(im)
    im.onerror = () => no(new Error('picture'))
    im.src = src
  })

/** Throws when WebGL is not available; the page then shows the same city as ordinary pictures. */
export function startScene(canvas: HTMLCanvasElement, o: Options): Scene {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) throw new Error('no webgl')
  const sky = program(gl, QUAD_VS, SKY_FS)
  const city = program(gl, QUAD_VS, CITY_FS)
  const fire = program(gl, FIRE_VS, FIRE_FS)

  const quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)

  const data = new Float32Array(PARTICLES * TAIL * 7)
  for (let i = 0, n = 0; i < PARTICLES; i++) {
    // evenly spread over a sphere, then shaken a little
    const z = 1 - (2 * (i + 0.5)) / PARTICLES
    const a = i * 2.399963 + Math.random() * 0.35
    const s = Math.sqrt(1 - z * z)
    const spread = Math.random()
    const rnd = Math.random()
    for (let t = 0; t < TAIL; t++, n += 7) data.set([Math.cos(a) * s, Math.sin(a) * s, z, spread, t / TAIL, rnd, i / PARTICLES], n)
  }
  const sparks = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, sparks)
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)

  let w = 0
  let h = 0
  let dpr = 1
  let unit = 1 // css pixels per unit
  let left = 0
  let top = 0
  let scale = 1 // the city against the gate
  let shift = 0
  let ready = false
  let dead = false
  let raf = 0
  let last = 0
  let clock = 0
  let visible = true
  let mx = 0
  let my = 0
  let bursts: Burst[] = []
  let nextAt = 2.7
  let count = 0

  const measure = () => {
    w = canvas.clientWidth
    h = canvas.clientHeight
    dpr = Math.min(window.devicePixelRatio || 1, 2, 2560 / Math.max(w, 1))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    const wp = o.stage.offsetWidth
    unit = wp / 2000
    left = (w - wp) / 2
    top = o.stage.offsetTop
    const upright = h > w
    scale = upright ? 1.12 : 1.05
    // upright screens crop the photograph to the arches; bring the tower in from the edge
    shift = upright ? Math.min(0, w * 0.765 - (left + TOWER_X * unit)) : 34 * unit
  }

  const pick = <T,>(xs: T[]) => xs[Math.floor(Math.random() * xs.length)]
  const add = (x: number, y: number, r: number, name: KindName, at: number, loud = 1) => {
    const kind = KINDS[name]
    const [a, z] = pick(PAIRS[name])
    bursts.push({ x, y, fx: x + (Math.random() - 0.5) * r * 0.5, fy: top + WALL * unit, r: r * kind.size, at, kind, a, z, loud })
    if (bursts.length > 8) bursts.shift()
  }

  /** One or several shells, placed clear of the words. */
  const launch = () => {
    const upright = h > w
    const names: KindName[] = ['willow', 'peony', 'mum', 'willow', 'mum', 'peony', 'mum']
    const t = clock + RISE
    if (upright) {
      const r = w * (0.2 + Math.random() * 0.07)
      const left = count % 2 === 0
      add(w * (left ? 0.2 + Math.random() * 0.14 : 0.46 + Math.random() * 0.14), h * (0.44 + Math.random() * 0.07), r, names[count % names.length], t)
      if (count % 4 === 3) add(w * 0.9, h * 0.47, r * 0.7, 'peony', t + 0.35, 0.7)
      nextAt = clock + 1.5 + Math.random() * 0.9
    } else {
      const m = Math.min(w * 0.125, h * 0.2)
      const side = count % 2 === 0
      const x = side ? 0.07 + Math.random() * 0.12 : 0.81 + Math.random() * 0.12
      add(w * x, h * (0.2 + Math.random() * 0.13), m * (0.85 + Math.random() * 0.3), names[count % names.length], t)
      if (count % 3 === 1) add(w * (0.4 + Math.random() * 0.14), h * 0.47, m * 0.42, pick(['peony', 'mum'] as KindName[]), t + 0.5, 0.5)
      if (count % 5 === 4) {
        add(w * 0.13, h * 0.27, m, 'willow', t + 0.45)
        add(w * 0.87, h * 0.23, m * 1.05, 'willow', t + 0.7)
      }
      nextAt = clock + (count % 5 === 4 ? 3 : 1.35 + Math.random() * 0.9)
    }
    count++
  }

  const loudness = (b: Burst) => {
    const t = clock - b.at
    return t < 0 ? 0 : b.loud * (Math.exp(-t * 5.5) * 1.5 + 0.42 * Math.exp(-t * 1.5))
  }

  const draw = () => {
    const reveal = o.still ? 1.3 : Math.min(1.3, Math.max(0, (clock - 0.25) / 2.7))
    const arrive = o.still ? 0 : Math.pow(1 - Math.min(1, clock / 2.8), 3)
    const scroll = o.still ? 0 : Math.max(0, window.scrollY) * 0.16
    const horizon = top + WALL * unit + arrive * 46 * unit + scroll - my * 3
    const towerX = left + TOWER_X * unit + shift - mx * 8

    const pos = new Float32Array(32)
    const col = new Float32Array(24)
    const sum: RGB = [0, 0, 0]
    bursts.forEach((b, i) => {
      const I = loudness(b)
      const m = Math.min(1, Math.max(0, (clock - b.at) / b.kind.life - 0.2) * 2.5)
      pos.set([b.x, b.y, I, b.r], i * 4)
      for (let k = 0; k < 3; k++) {
        const c = b.a[k] * (1 - m) + b.z[k] * m
        col[i * 3 + k] = c
        sum[k] += c * I * (b.r / Math.min(w, h)) * 4
      }
    })
    o.onLight(sum)

    gl.viewport(0, 0, canvas.width, canvas.height)
    const rect = (pr: typeof sky, r: [number, number, number, number]) => {
      gl.useProgram(pr.p)
      gl.bindBuffer(gl.ARRAY_BUFFER, quad)
      const a = gl.getAttribLocation(pr.p, 'a')
      gl.enableVertexAttribArray(a)
      gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
      gl.uniform4f(pr.u('uRect'), ...r)
      gl.uniform2f(pr.u('uSize'), w, h)
      gl.uniform1f(pr.u('uUnit'), unit)
      gl.uniform1f(pr.u('uTime'), clock)
      gl.uniform4fv(pr.u('uB'), pos)
      gl.uniform3fv(pr.u('uC'), col)
    }

    gl.disable(gl.BLEND)
    rect(sky, [0, 0, w, h])
    gl.uniform1f(sky.u('uHorizon'), horizon)
    gl.uniform1f(sky.u('uTower'), towerX)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.useProgram(fire.p)
    gl.bindBuffer(gl.ARRAY_BUFFER, sparks)
    const d = gl.getAttribLocation(fire.p, 'aDir')
    const s = gl.getAttribLocation(fire.p, 'aSeed')
    gl.enableVertexAttribArray(d)
    gl.enableVertexAttribArray(s)
    gl.vertexAttribPointer(d, 4, gl.FLOAT, false, 28, 0)
    gl.vertexAttribPointer(s, 3, gl.FLOAT, false, 28, 16)
    gl.uniform2f(fire.u('uSize'), w, h)
    gl.uniform1f(fire.u('uDpr'), dpr)
    gl.uniform1f(fire.u('uRise'), RISE)
    for (const b of bursts) {
      const { kind } = b
      gl.uniform2f(fire.u('uAt'), b.x, b.y)
      gl.uniform2f(fire.u('uFrom'), b.fx, b.fy)
      gl.uniform1f(fire.u('uR'), b.r)
      gl.uniform1f(fire.u('uGrain'), Math.min(1.35, Math.max(0.8, b.r / 125)))
      gl.uniform1f(fire.u('uT'), clock - b.at)
      gl.uniform1f(fire.u('uK'), kind.k)
      gl.uniform1f(fire.u('uG'), kind.g)
      gl.uniform1f(fire.u('uLife'), kind.life)
      gl.uniform1f(fire.u('uTail'), kind.tail)
      gl.uniform1f(fire.u('uGlit'), kind.glit)
      gl.uniform3fv(fire.u('uA'), b.a)
      gl.uniform3fv(fire.u('uZ'), b.z)
      gl.drawArrays(gl.POINTS, 0, PARTICLES * TAIL)
    }
    gl.disableVertexAttribArray(s)

    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    const cu = unit * scale
    rect(city, [towerX - TOWER_X * cu, horizon - (WALL - CITY_TOP) * cu, 2000 * cu, CITY_H * cu])
    gl.uniform1f(city.u('uReveal'), reveal)
    ;['uCity', 'uLights', 'uFaces'].forEach((n, i) => gl.uniform1i(city.u(n), i))
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }

  /** One composed moment, for people who asked for less motion. */
  const pose = () => {
    clock = 10
    bursts = []
    const upright = h > w
    const m = Math.min(w * 0.125, h * 0.2)
    if (upright) add(w * 0.34, h * 0.46, w * 0.24, 'willow', clock - 1.25)
    else {
      add(w * 0.17, h * 0.27, m * 1.15, 'willow', clock - 1.3)
      add(w * 0.86, h * 0.24, m, 'mum', clock - 0.75)
    }
    draw()
  }

  const loop = (now: number) => {
    if (dead) return
    clock += Math.min(0.05, last ? (now - last) / 1000 : 0.016)
    last = now
    if (clock > nextAt - RISE) launch()
    bursts = bursts.filter((b) => clock - b.at < b.kind.life + b.kind.tail)
    draw()
    if (visible) raf = requestAnimationFrame(loop)
  }

  const refresh = () => {
    if (dead) return
    measure()
    if (ready && o.still) pose()
  }

  const load = async () => {
    measure()
    const src = o.images(unit * scale * dpr)
    const pics = await Promise.all([picture(src.city), picture(src.lights), picture(src.faces)])
    if (dead) return
    pics.forEach((im, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    })
    ready = true
    if (o.still) pose()
    else raf = requestAnimationFrame(loop)
    o.onReady()
  }
  const loading = load()
  loading.catch(() => canvas.dispatchEvent(new Event('scenefailed')))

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
    mx += ((e.clientX / w) * 2 - 1 - mx) * 0.12
    my += ((e.clientY / h) * 2 - 1 - my) * 0.12
  }
  window.addEventListener('pointermove', move, { passive: true })

  return {
    tap: (x, y) => {
      if (!ready || o.still) return
      const r = h > w ? w * 0.22 : Math.min(w * 0.125, h * 0.2)
      add(x, y, r * (0.85 + Math.random() * 0.3), pick(Object.keys(KINDS) as KindName[]), clock)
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
