/*
  The title screen's backdrop, "the tangle" (raw WebGL2; React side in HeroTangle.tsx).
  One real trip teaches the grammar: the cursor clicks + Add Event on Attribution and the camera flies to Events,
  leaving a line. Then the camera pulls back and the rest of the old setup runs as a time-lapse, each trip a line
  that draws itself, faster and faster: back to Attribution, out to the docs, Sources, AI settings, the docs again,
  a call with CS. Depth means distance from where the customer wants to be: Attribution at the front (z 0),
  product pages one step back, the docs and the CS booking page far back and dim. Lines dive back and climb forward
  between layers. The map tilts (Tiled's angles) and the title lands at T.card (about 5.5s).
  Screens are rendered by scripts/hero-spike/render.sh into public/assets/title/ (JPEG, sized by how close they're seen).
  Dev only: window.heroTangle has t, times and seek(seconds).
*/

const BASE = import.meta.env.BASE_URL
const PAGE = { w: 1512, h: 982 }
const BG: [number, number, number] = [0x27 / 255, 0x27 / 255, 0x27 / 255]

type V2 = [number, number]
type V3 = [number, number, number]
type PageId = 'hub' | 'events' | 'sources' | 'ai' | 'docs' | 'cs'
/** World space: x right, y down (page px), z toward the viewer (0 = Attribution, negative = further away). */
const PAGES: Record<PageId, { at: V3; src: string }> = {
  hub: { at: [0, 0, 0], src: 'title/no-events.jpg' },
  events: { at: [-2150, -1350, -3300], src: 'title/events.jpg' },
  sources: { at: [2150, -1350, -3300], src: 'title/sources.jpg' },
  ai: { at: [0, -2600, -5000], src: 'title/ai-settings.jpg' },
  docs: { at: [-3000, 1500, -8600], src: 'title/docs.jpg' },
  cs: { at: [3000, 1750, -9600], src: 'title/cs-booking.jpg' },
}
const ADD_EVENT: V2 = [875, 611] // + Add Event on the No events page

// ---------- the trips ----------
/** Colors Kyle approved: cyan for Events, lime for Sources, violet for AI. The help detours (docs, CS) are white,
 *  the neutral line option from v2, so no new color. */
const COLOR = { events: '#3fe0ff', sources: '#b6ff4d', ai: '#b49bff', help: '#f2f2f2' }
interface Trip { from: PageId; to: PageId; color: string }
const TRIPS: Trip[] = [
  { from: 'hub', to: 'events', color: COLOR.events }, // the one real trip
  { from: 'events', to: 'hub', color: COLOR.events },
  { from: 'hub', to: 'docs', color: COLOR.help },
  { from: 'docs', to: 'hub', color: COLOR.help },
  { from: 'hub', to: 'sources', color: COLOR.sources },
  { from: 'sources', to: 'hub', color: COLOR.sources },
  // Enable AI on the Recommendation Cards widget leaves Attribution for the AI settings page
  { from: 'hub', to: 'ai', color: COLOR.ai },
  { from: 'ai', to: 'hub', color: COLOR.ai },
  { from: 'hub', to: 'docs', color: COLOR.help },
  { from: 'docs', to: 'cs', color: COLOR.help },
  { from: 'cs', to: 'hub', color: COLOR.help },
]

// ---------- timeline ----------
const T = {
  cursorIn: 0.3,
  moveTo: [0.45, 1.2] as V2, // cursor to + Add Event
  click: 1.25,
  fly: [1.4, 2.6] as V2, // the real trip
  pull: [2.85, 4.5] as V2, // pull back to the whole tangle
  tilt: [3.4, 5.9] as V2,
  card: 5.5,
}
/** Trip windows: the first is the real flight; the rest are the time-lapse, each quicker than the last. */
const WIN: V2[] = [T.fly]
{
  let t = 3.05, d = 0.44
  for (let i = 1; i < TRIPS.length; i++) { WIN.push([t, t + d]); t += d + 0.03; d *= 0.85 }
}
/** Page states, swapped as trips land. */
const SWAPS: { page: PageId; t: number; src: string }[] = [
  { page: 'hub', t: WIN[1][1], src: 'title/events-undefined-manage.jpg' },
  { page: 'sources', t: WIN[4][1], src: 'title/sources-connected.jpg' },
  { page: 'hub', t: WIN[5][1], src: 'title/ai-off.jpg' },
  { page: 'ai', t: WIN[6][1], src: 'title/ai-on.jpg' },
  { page: 'hub', t: WIN[7][1], src: 'title/recs-processing.jpg' },
]
const END = T.tilt[1] + 0.4

// ---------- small math ----------
type M4 = Float32Array
const mul = (a: M4, b: M4): M4 => {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s }
  return o
}
const ident = (): M4 => { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m }
const trans = (x: number, y: number, z: number): M4 => { const m = ident(); m[12] = x; m[13] = y; m[14] = z; return m }
const rot = (axis: 'x' | 'y' | 'z', deg: number): M4 => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a), m = ident()
  if (axis === 'x') { m[5] = c; m[6] = s; m[9] = -s; m[10] = c }
  if (axis === 'y') { m[0] = c; m[2] = -s; m[8] = s; m[10] = c }
  if (axis === 'z') { m[0] = c; m[1] = s; m[4] = -s; m[5] = c }
  return m
}
const FOV = 30, TAN = Math.tan(((FOV / 2) * Math.PI) / 180)
const persp = (aspect: number, near: number, far: number, shiftX: number): M4 => {
  const f = 1 / TAN, m = new Float32Array(16)
  m[0] = f / aspect; m[5] = f; m[10] = (far + near) / (near - far); m[11] = -1; m[14] = (2 * far * near) / (near - far); m[8] = -shiftX
  return m
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const travel = (x: number) => { x = clamp01(x); return x < 0.42 ? 0.42 * Math.pow(x / 0.42, 2.4) : 0.42 + 0.58 * (1 - Math.pow(1 - (x - 0.42) / 0.58, 3)) }
const glide = (x: number) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
const settle = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const smooth = (a: number, b: number, x: number) => { const k = clamp01((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const hex = (h: string): V3 => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as V3

// ---------- routes: right angles in each layer, a smooth dive between layers ----------
const CORNER = 80, STEP = 10
interface Route { pts: V3[]; cum: number[]; len: number; first: number; color: V3 }
function buildRoutes() {
  const all: { p: V3; n: V2 }[] = []
  const routes: Route[] = TRIPS.map((trip, i) => {
    const A = PAGES[trip.from].at, B = PAGES[trip.to].at
    const side = Math.sign(B[0] - A[0]) || -1
    // stagger so trips sharing a page don't sit on top of each other
    const yA = A[1] + ((i * 3) % 5 - 2) * 95, yB = B[1] + ((i * 2 + 1) % 5 - 2) * 95
    const sx = A[0] + side * (PAGE.w / 2 + 18), gap = 150 + (i % 4) * 85
    // a page straight above or below: come in from the same side you left, on the far edge's near side
    const arrive = Math.abs(B[0] - A[0]) < PAGE.w ? 1 : side
    const ex = B[0] - arrive * (PAGE.w / 2 + 14)
    const way: V2[] = [[sx, yA], [sx + side * gap, yA], [sx + side * gap, yB], [ex, yB]]
    // 2D path with rounded corners
    const flat: V2[] = []
    for (let s = 1; s < way.length; s++) {
      const a = way[s - 1], b = way[s]
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L
      const r0 = s > 1 ? Math.min(CORNER, L / 2) : 0, r1 = s < way.length - 1 ? Math.min(CORNER, L / 2) : 0
      for (let d = r0; d <= L - r1; d += STEP) flat.push([a[0] + ux * d, a[1] + uy * d])
      flat.push([a[0] + ux * (L - r1), a[1] + uy * (L - r1)])
      if (s < way.length - 1) {
        const c = way[s + 1], M = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, vx = (c[0] - b[0]) / M, vy = (c[1] - b[1]) / M
        const r = Math.min(CORNER, L / 2, M / 2)
        const p0: V2 = [b[0] - ux * r, b[1] - uy * r], p2: V2 = [b[0] + vx * r, b[1] + vy * r]
        for (let k = 1; k < 12; k++) { const u = k / 12, w = 1 - u; flat.push([w * w * p0[0] + 2 * w * u * b[0] + u * u * p2[0], w * w * p0[1] + 2 * w * u * b[1] + u * u * p2[1]]) }
      }
    }
    const cum2 = [0]
    for (let k = 1; k < flat.length; k++) cum2.push(cum2[k - 1] + Math.hypot(flat[k][0] - flat[k - 1][0], flat[k][1] - flat[k - 1][1]))
    // the dive happens along the middle run, between the first and last corners
    const runA = gap, runB = cum2[cum2.length - 1] - Math.abs(ex - (sx + side * gap))
    const pts: V3[] = flat.map((p, k) => [p[0], p[1], lerp(A[2], B[2], smooth(runA * 0.6, runB + (cum2[cum2.length - 1] - runB) * 0.25, cum2[k]))])
    const cum = [0]
    for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1], pts[k][2] - pts[k - 1][2]))
    const first = all.length
    pts.forEach((p, k) => {
      const q = pts[Math.max(0, k - 1)], s2 = pts[Math.min(pts.length - 1, k + 1)]
      let tx = s2[0] - q[0], ty = s2[1] - q[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl
      all.push({ p, n: [-ty, tx] })
    })
    return { pts, cum, len: cum[cum.length - 1], first, color: hex(trip.color) }
  })
  return { routes, all }
}
const ROUTES = buildRoutes()

// ---------- GL ----------
const PLATE_VS = `#version 300 es
in vec2 aPos; uniform mat4 uM; uniform vec3 uC; uniform vec2 uS; out vec2 vP;
void main(){ vP = aPos * uS; gl_Position = uM * vec4(uC.xy + vP, uC.z, 1.0); }`
const PLATE_FS = `#version 300 es
precision highp float; in vec2 vP; uniform vec2 uS; uniform sampler2D uTex; uniform float uOpacity; uniform float uBright; uniform float uFog;
uniform vec3 uBg; uniform int uMode; uniform float uR; uniform float uCell; uniform float uFade; out vec4 o;
float sd(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
void main(){
  if (uMode == 4) {
    vec2 idx = floor(vP / uCell + 0.5), g = vP - idx * uCell; float d = length(g);
    bool major = mod(abs(idx.x), 5.0) < 0.5 && mod(abs(idx.y), 5.0) < 0.5;
    float r = (major ? 2.6 : 1.6) * uCell / 56.0, aa = fwidth(d), rr = max(r, aa * (major ? 1.1 : 0.75));
    float a = 1.0 - smoothstep(rr - aa * 0.5, rr + aa * 0.5, d);
    if (!major) a *= min(1.0, (r * r) / (rr * rr));
    float fade = 1.0 - smoothstep(uFade * 0.6, uFade, length(vP * vec2(0.62, 1.0)));
    o = vec4(1.0, 1.0, 1.0, a * (major ? 0.3 : 0.13) * fade * uOpacity); return;
  }
  if (uMode == 1) { float d = sd(vP, uS*0.5 - 160.0, 40.0); o = vec4(0,0,0, exp(-max(d,0.0)/70.0) * 0.55 * uOpacity * (1.0 - uFog)); return; }
  float d = sd(vP, uS*0.5, uR); float aa = fwidth(d);
  vec2 uv = vec2(vP.x/uS.x + 0.5, -vP.y/uS.y + 0.5);
  vec3 c = texture(uTex, uv).rgb * uBright;
  o = vec4(mix(c, uBg, uFog), (1.0 - smoothstep(-aa, aa, d)) * uOpacity);
}`
const LINE_VS = `#version 300 es
in vec3 aPos; in vec2 aN; in float aSide; uniform mat4 uM; uniform float uW; uniform float uCamZ; out float vSide; out float vFog;
void main(){ vSide = aSide; vFog = clamp((-(aPos.z - uCamZ * 0.4)) / 9500.0, 0.0, 1.0) * 0.55;
  gl_Position = uM * vec4(aPos.x + aN.x * aSide * uW, -(aPos.y + aN.y * aSide * uW), aPos.z, 1.0); }`
const LINE_FS = `#version 300 es
precision highp float; in float vSide; in float vFog; uniform vec3 uColor; uniform vec3 uBg; out vec4 o;
void main(){ float aa = fwidth(vSide); o = vec4(mix(uColor, uBg, vFog), 1.0 - smoothstep(1.0 - aa*1.5, 1.0, abs(vSide))); }`
const fogAt = (z: number, camZ: number) => clamp01(-(z - camZ * 0.4) / 9500) * 0.62

function program(gl: WebGL2RenderingContext, vs: string, fs: string) {
  const mk = (type: number, src: string) => {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader')
    return s
  }
  const p = gl.createProgram()!
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link')
  const cache: Record<string, WebGLUniformLocation | null> = {}
  return { p, u: (n: string) => (n in cache ? cache[n] : (cache[n] = gl.getUniformLocation(p, n))) }
}
function loadTex(gl: WebGL2RenderingContext, src: string, aniso: EXT_texture_filter_anisotropic | null) {
  return new Promise<WebGLTexture>((res, rej) => {
    const img = new Image()
    img.onload = () => {
      const t = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8)
      res(t)
    }
    img.onerror = rej
    img.src = `${BASE}assets/${src}`
  })
}

// ---------- camera: a function of time ----------
const headOnH = (aspect: number) => Math.max(PAGE.h, PAGE.w / aspect) * 1.07
/** The whole tangle: aimed between the layers, wide enough for the near pages. */
const WIDE = { x: 900, y: 150, z: -3600 }
const wideH = (aspect: number) => Math.max(5400, 9000 / aspect)
interface Cam { x: number; y: number; z: number; h: number; yaw: number; pitch: number }
function camAt(t: number, aspect: number): Cam {
  const H0 = headOnH(aspect), a = PAGES.hub.at, b = PAGES.events.at
  if (t < T.fly[0]) return { x: a[0], y: a[1], z: a[2], h: H0, yaw: 0, pitch: 0 }
  if (t < T.fly[1]) {
    const u = (t - T.fly[0]) / (T.fly[1] - T.fly[0]), k = travel(u), lift = Math.pow(Math.sin(Math.PI * u), 0.85)
    const peak = Math.max((Math.abs(b[1] - a[1]) + PAGE.h) * 1.15, ((Math.abs(b[0] - a[0]) + PAGE.w) / aspect) * 1.15)
    return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), h: lerp(H0, peak, lift), yaw: 8 * lift, pitch: -6 * lift }
  }
  const k = glide((t - T.pull[0]) / (T.pull[1] - T.pull[0]))
  return { x: lerp(b[0], WIDE.x, k), y: lerp(b[1], WIDE.y, k), z: lerp(b[2], WIDE.z, k), h: lerp(H0, wideH(aspect), k), yaw: 0, pitch: 0 }
}

export interface TangleOptions {
  /** Called when the title should show (true) or hide again (false, after a replay). */
  onCard: (show: boolean) => void
  /** Start on the finished frame: reduced motion, or coming back to the title after it already played. */
  finished: boolean
}
export interface Tangle {
  /** Jump to the title (a click on the backdrop while the time-lapse runs). */
  skip: () => void
  dispose: () => void
}

/** Starts the tangle on a canvas. Returns null without WebGL2 (the title then shows on the plain page). */
export function startHeroTangle(canvas: HTMLCanvasElement, cursorEl: HTMLElement, rippleEl: HTMLElement, { onCard, finished }: TangleOptions): Tangle | null {
  const ctx = canvas.getContext('webgl2', { antialias: true })
  if (!ctx) return null
  const gl: WebGL2RenderingContext = ctx
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  const plate = program(gl, PLATE_VS, PLATE_FS)
  const line = program(gl, LINE_VS, LINE_FS)

  const quadVao = gl.createVertexArray()!
  gl.bindVertexArray(quadVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(plate.p, 'aPos')
  gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  const lp = gl.getAttribLocation(line.p, 'aPos'), ln = gl.getAttribLocation(line.p, 'aN'), ls = gl.getAttribLocation(line.p, 'aSide')
  const lineVao = gl.createVertexArray()!
  gl.bindVertexArray(lineVao)
  const vb = new Float32Array(ROUTES.all.length * 12)
  ROUTES.all.forEach(({ p, n }, i) => vb.set([p[0], p[1], p[2], n[0], n[1], 1, p[0], p[1], p[2], n[0], n[1], -1], i * 12))
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, vb, gl.STATIC_DRAW)
  const attrs = () => {
    gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 3, gl.FLOAT, false, 24, 0)
    gl.enableVertexAttribArray(ln); gl.vertexAttribPointer(ln, 2, gl.FLOAT, false, 24, 12)
    gl.enableVertexAttribArray(ls); gl.vertexAttribPointer(ls, 1, gl.FLOAT, false, 24, 20)
  }
  attrs()
  // arrowheads and start dots: rebuilt per frame
  const headVao = gl.createVertexArray()!
  gl.bindVertexArray(headVao)
  const headBuf = gl.createBuffer()!
  gl.bindBuffer(gl.ARRAY_BUFFER, headBuf); gl.bufferData(gl.ARRAY_BUFFER, 4096 * 24, gl.DYNAMIC_DRAW)
  attrs()

  let t = finished ? END : 0
  let cardShown = false, disposed = false
  let tex: Record<string, WebGLTexture> = {}

  function draw() {
    const dpr = Math.min(devicePixelRatio, 2)
    const cssW = canvas.clientWidth, cssH = canvas.clientHeight
    const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr)
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    gl.viewport(0, 0, W, H)
    gl.clearColor(BG[0], BG[1], BG[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const aspect = W / H

    const cam = camAt(t, aspect)
    const k = glide((t - T.tilt[0]) / (T.tilt[1] - T.tilt[0]))
    const dist = cam.h / 2 / TAN
    // rotations happen around the point the camera looks at (GL coords: y up)
    const c: V3 = [cam.x, -cam.y, cam.z]
    const around = (m: M4) => mul(trans(c[0], c[1], c[2]), mul(m, trans(-c[0], -c[1], -c[2])))
    const R = mul(mul(rot('z', 4 * k), mul(rot('y', 18 * k + cam.yaw), rot('x', -9 * k + cam.pitch))), ident())
    const view = mul(trans(-c[0], -c[1], -c[2] - dist), around(R))
    const M = mul(persp(aspect, dist * 0.08, dist * 8, 0.55 * k), view)
    const wk = Math.pow(cam.h / 1000, 0.62)

    // ---- grid, far back ----
    gl.disable(gl.DEPTH_TEST)
    gl.useProgram(plate.p); gl.bindVertexArray(quadVao)
    gl.uniformMatrix4fv(plate.u('uM'), false, M); gl.uniform1f(plate.u('uR'), 14); gl.uniform3f(plate.u('uBg'), ...BG)
    gl.uniform1i(plate.u('uTex'), 0)
    const plateAt = (at: V3, size: { w: number; h: number }, opacity: number, mode: number, bright = 1, fog = 0) => {
      const pad = mode === 1 ? 320 : 0
      gl.uniform3f(plate.u('uC'), at[0], -(at[1] + (mode === 1 ? 40 : 0)), at[2])
      gl.uniform2f(plate.u('uS'), size.w + pad, size.h + pad)
      gl.uniform1f(plate.u('uOpacity'), opacity); gl.uniform1f(plate.u('uBright'), bright); gl.uniform1f(plate.u('uFog'), fog)
      gl.uniform1i(plate.u('uMode'), mode)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    gl.uniform1f(plate.u('uCell'), 260); gl.uniform1f(plate.u('uFade'), 26000)
    plateAt([0, 300, -13000], { w: 70000, h: 50000 }, 1, 4)

    // ---- pages, far to near: shadow, then the page ----
    const arrival = (id: PageId) => { const i = TRIPS.findIndex((tr) => tr.to === id); return i < 0 ? -1 : WIN[i][0] + (WIN[i][1] - WIN[i][0]) * 0.7 }
    const srcAt = (id: PageId) => { let s = PAGES[id].src; for (const w of SWAPS) if (w.page === id && t >= w.t) s = w.src; return s }
    const order = (Object.keys(PAGES) as PageId[]).sort((a, b) => PAGES[a].at[2] - PAGES[b].at[2])
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL)
    for (const id of order) {
      const { at } = PAGES[id]
      const fog = fogAt(at[2], cam.z)
      gl.depthMask(false)
      plateAt([at[0], at[1], at[2] - 2], PAGE, 1, 1, 1, fog)
      gl.depthMask(true)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[srcAt(id)])
      const lit = id === 'hub' ? 1 : settle((t - arrival(id)) / 0.4)
      plateAt(at, PAGE, 1, 0, lerp(0.25, 1, lit), fog)
    }

    // ---- the trips ----
    gl.useProgram(line.p)
    gl.uniformMatrix4fv(line.u('uM'), false, M); gl.uniform3f(line.u('uBg'), ...BG); gl.uniform1f(line.u('uCamZ'), cam.z)
    const lw = 2.1 * wk
    const heads: number[] = []
    const pushTri = (pts: V3[], color: V3) => { for (const p of pts) heads.push(p[0], p[1], p[2], 0, 0, 0); return color }
    const headColors: { first: number; count: number; color: V3 }[] = []
    ROUTES.routes.forEach((r, i) => {
      const [t0, t1] = WIN[i]
      if (t < t0) return
      const f = i === 0 ? travel((t - t0) / (t1 - t0)) : settle((t - t0) / (t1 - t0))
      const upto = f * r.len
      let n = 1
      while (n < r.pts.length && r.cum[n] <= upto) n++
      gl.bindVertexArray(lineVao)
      gl.uniform1f(line.u('uW'), lw); gl.uniform3f(line.u('uColor'), ...r.color)
      gl.drawArrays(gl.TRIANGLE_STRIP, r.first * 2, n * 2)
      // start dot and an arrowhead at the tip (in its layer)
      const first = heads.length / 6
      const s0 = r.pts[0], dot = Math.min(lw * 2.4, 22)
      for (let a = 0; a < 16; a++) {
        const a0 = (a / 16) * Math.PI * 2, a1 = ((a + 1) / 16) * Math.PI * 2
        pushTri([s0, [s0[0] + Math.cos(a0) * dot, s0[1] + Math.sin(a0) * dot, s0[2]], [s0[0] + Math.cos(a1) * dot, s0[1] + Math.sin(a1) * dot, s0[2]]], r.color)
      }
      const tip = r.pts[n - 1], prev = r.pts[Math.max(0, n - 3)]
      let dx = tip[0] - prev[0], dy = tip[1] - prev[1]; const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl
      const hs = 9 * wk, hl = 18 * wk
      pushTri([[tip[0] + dx * hl * 0.6, tip[1] + dy * hl * 0.6, tip[2]], [tip[0] - dx * hl * 0.4 - dy * hs, tip[1] - dy * hl * 0.4 + dx * hs, tip[2]], [tip[0] - dx * hl * 0.4 + dy * hs, tip[1] - dy * hl * 0.4 - dx * hs, tip[2]]], r.color)
      headColors.push({ first, count: heads.length / 6 - first, color: r.color })
    })
    if (heads.length) {
      gl.bindVertexArray(headVao); gl.bindBuffer(gl.ARRAY_BUFFER, headBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(heads))
      gl.uniform1f(line.u('uW'), 0)
      for (const h of headColors) { gl.uniform3f(line.u('uColor'), ...h.color); gl.drawArrays(gl.TRIANGLES, h.first, h.count) }
    }
    gl.disable(gl.DEPTH_TEST)

    // ---- the cursor: only on the first page, head-on ----
    const sc = cssH / headOnH(aspect)
    const at = (p: V2): V2 => [cssW / 2 + (p[0] - PAGE.w / 2) * sc, cssH / 2 + (p[1] - PAGE.h / 2) * sc]
    const start: V2 = [1120, 780]
    const m = settle((t - T.moveTo[0]) / (T.moveTo[1] - T.moveTo[0]))
    const pos = at([lerp(start[0], ADD_EVENT[0], m), lerp(start[1], ADD_EVENT[1], m) - Math.sin(Math.PI * m) * 40])
    const vis = settle((t - T.cursorIn) / 0.3) * (1 - settle((t - T.fly[0]) / 0.25))
    const press = t >= T.click && t < T.click + 0.12 ? 0.86 : 1
    cursorEl.style.transform = `translate(${pos[0]}px, ${pos[1]}px) scale(${(sc * 1.45 * press).toFixed(3)})`
    cursorEl.style.opacity = String(vis)
    const rp = (t - T.click) / 0.5
    const rpos = at(ADD_EVENT)
    rippleEl.style.opacity = rp >= 0 && rp < 1 ? String((1 - rp) * 0.9) : '0'
    rippleEl.style.transform = `translate(${rpos[0]}px, ${rpos[1]}px) scale(${(sc * 1.45 * (0.3 + rp * 1.1)).toFixed(3)})`

    const show = t >= T.card
    if (show !== cardShown) { cardShown = show; onCard(show) }
  }

  let last = performance.now(), raf = 0
  const frame = (now: number) => {
    raf = 0
    if (disposed) return
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    t += dt
    draw()
    if (t < END && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const wake = () => { if (!raf && !disposed && Object.keys(tex).length) { last = performance.now(); raf = requestAnimationFrame(frame) } }
  const srcs = new Set<string>([...Object.values(PAGES).map((p) => p.src), ...SWAPS.map((s) => s.src)])
  Promise.all([...srcs].map((src) => loadTex(gl, src, aniso).then((tx) => [src, tx] as const)))
    .then((list) => { tex = Object.fromEntries(list); wake() })
    .catch(() => { if (!disposed) onCard(true) }) // a screen failed to load: show the title on the plain page
  const ro = new ResizeObserver(wake)
  ro.observe(canvas)
  document.addEventListener('visibilitychange', wake)
  if (import.meta.env.DEV) (window as unknown as { heroTangle: object }).heroTangle = { get t() { return t }, times: { T, WIN, END }, seek: (x: number) => { t = x; wake() } }
  return {
    skip: () => { if (t < T.card) { t = T.card; wake() } },
    dispose: () => {
      disposed = true
      if (raf) cancelAnimationFrame(raf)
      ro.disconnect()
      document.removeEventListener('visibilitychange', wake)
      // textures freed by hand: losing the context would break a remount on the same canvas (React's dev double mount)
      for (const tx of Object.values(tex)) gl.deleteTexture(tx)
      tex = {}
    },
  }
}
