/*
  SPIKE v2 (throwaway): "transported". Raw WebGL2, like the Polaris stack.
  A real cursor works through the app head-on: it clicks Events in Attribution's sidebar, and the camera lifts off the
  page and carries you across the dark to the Events page, landing head-on with the cursor still on the same sidebar
  item. It creates an event (drawer, typing, Save), clicks Attribution, and is carried back. The trips speed up
  (Manage conversions, Sources, Freshpaint AI). Each trip leaves a clean connector behind: a ring on the exact control
  that was clicked, one weight, right angles with rounded corners, hops where it crosses an earlier line, an arrowhead
  at the page it opened. Then the camera pulls all the way back to the whole tidy, too-busy map, tilts away (Tiled's
  angles) and the hero card comes up.
  Review keys: R replays, Space pauses. ?at=<seconds> starts there, ?speed=0.5 slows it down.
*/

const BASE = import.meta.env.BASE_URL
const PAGE = { w: 1512, h: 982 }
const DRAWER = { w: 420, h: 982 } // the walkthrough's drawer width
/** Manage conversions: a bottom sheet the full width of the page, from just under the top bar to the bottom. */
const SHEET = { w: 1512, h: 934, top: 48 }
const inSheet = (p: V2): V2 => [p[0], SHEET.top + p[1]]
const PAGE_BG: [number, number, number] = [0x27 / 255, 0x27 / 255, 0x27 / 255]

// ---------- the space (y-down, px) ----------
type V2 = [number, number]
type PageId = 'hub' | 'events' | 'sources'
const PAGES: Record<PageId, { at: V2; src: string }> = {
  hub: { at: [0, 0], src: 'hunch/no-events.png' },
  events: { at: [-2000, -1250], src: 'hero-spike/events.png' },
  sources: { at: [2000, -1250], src: 'hero-spike/sources.png' },
}
const world = (p: PageId, l: V2): V2 => [PAGES[p].at[0] + l[0] - PAGE.w / 2, PAGES[p].at[1] + l[1] - PAGE.h / 2]
const NAV = { ai: [64, 192] as V2, sources: [64, 244] as V2, events: [64, 297] as V2, attribution: [86, 446] as V2 }
const DRAWER_X = PAGE.w - DRAWER.w // a drawer's left edge, in its page's coordinates

/** A connector starts just off the page's left edge, level with the nav item that was clicked, so the line never covers the UI. */
const ADD_EVENT: V2 = [875, 611] // + Add Event, on the No events page
const port = (p: PageId, nav: V2): V2 => world(p, [-16, nav[1]])
/** Connector routes: right-angle polylines in world px, start at the clicked control, end on the page it opened. */
const R = {
  c1: [port('hub', ADD_EVENT), [-1000, 120], [-1000, -1100], [-1244, -1100]] as V2[],
  c2: [port('events', NAV.attribution), [-2900, -1295], [-2900, 250], [-756, 250]] as V2[],
  c3: [port('hub', NAV.sources), [-880, -247], [-880, -690], [1500, -690], [1500, -759]] as V2[],
  c4: [port('sources', NAV.attribution), [1160, -1295], [1160, -300], [756, -300]] as V2[],
}
type RouteId = keyof typeof R

// ---------- the script ----------
type Step =
  | { k: 'wait'; d: number }
  | { k: 'move'; to: V2; d: number }
  | { k: 'click' }
  | { k: 'fly'; to: PageId; d: number; route: RouteId }
  | { k: 'drawer'; id: 'd1'; show: boolean }
  | { k: 'type'; d: number }
  | { k: 'swap'; page: PageId; src: string; mid?: boolean }
  | { k: 'sheet'; show: boolean }
  | { k: 'sheetState'; src: string }
  | { k: 'accel' } // from here on, every trip runs a little quicker than the last
  | { k: 'end' }
/** Title timing, to compare (Kyle, 2026-12-10): last = the trip, then the title (any click or key skips to it);
 *  first = the title from the start, the trip plays smaller on the right; short = the trip at a quicker pace with a
 *  condensed sheet, then the title. */
const TITLE = (new URLSearchParams(location.search).get('title') ?? 'last') as 'last' | 'first' | 'short'
const SCRIPT_FULL: Step[] = [
  { k: 'wait', d: 0.55 },
  { k: 'move', to: ADD_EVENT, d: 0.8 }, { k: 'click' },
  { k: 'fly', to: 'events', d: 1.2, route: 'c1' },
  { k: 'wait', d: 0.1 },
  { k: 'move', to: [1405, 126], d: 0.55 }, { k: 'click' }, { k: 'drawer', id: 'd1', show: true }, { k: 'wait', d: 0.35 },
  { k: 'move', to: [DRAWER_X + 210, 132], d: 0.4 }, { k: 'click' }, { k: 'type', d: 0.75 }, { k: 'wait', d: 0.1 },
  { k: 'move', to: [DRAWER_X + 358, 950], d: 0.4 }, { k: 'click' }, { k: 'drawer', id: 'd1', show: false }, { k: 'accel' }, { k: 'wait', d: 0.15 },
  { k: 'move', to: NAV.attribution, d: 0.45 }, { k: 'click' },
  { k: 'swap', page: 'hub', src: 'hero-spike/events-undefined-manage.png', mid: true },
  { k: 'fly', to: 'hub', d: 1.05, route: 'c2' },
  { k: 'wait', d: 0.1 },
  // Manage conversions, the real way: the button on the old page opens a bottom sheet; pick low-funnel events in its
  // picker (one of them gets flagged), close the picker, Save
  { k: 'move', to: [1385, 120], d: 0.35 }, { k: 'click' }, { k: 'sheet', show: true }, { k: 'wait', d: 0.25 },
  { k: 'move', to: inSheet([354, 476]), d: 0.3 }, { k: 'click' }, { k: 'sheetState', src: 'hero-spike/sheet-open.png' }, { k: 'wait', d: 0.15 },
  { k: 'move', to: inSheet([716, 467]), d: 0.25 }, { k: 'click' }, { k: 'sheetState', src: 'hero-spike/sheet-one.png' }, { k: 'wait', d: 0.06 },
  { k: 'move', to: inSheet([716, 632]), d: 0.22 }, { k: 'click' }, { k: 'sheetState', src: 'hero-spike/sheet-two.png' }, { k: 'wait', d: 0.06 },
  { k: 'move', to: inSheet([1180, 250]), d: 0.25 }, { k: 'click' }, { k: 'sheetState', src: 'hero-spike/sheet-filled.png' }, { k: 'wait', d: 0.28 },
  { k: 'move', to: inSheet([1432, 883]), d: 0.3 }, { k: 'click' }, { k: 'sheet', show: false }, { k: 'wait', d: 0.1 },
  { k: 'move', to: NAV.sources, d: 0.4 }, { k: 'click' },
  { k: 'fly', to: 'sources', d: 0.9, route: 'c3' },
  { k: 'move', to: [349, 417], d: 0.35 }, { k: 'click' }, { k: 'swap', page: 'sources', src: 'hero-spike/sources-connected.png' }, { k: 'wait', d: 0.15 },
  { k: 'move', to: NAV.attribution, d: 0.35 }, { k: 'click' },
  { k: 'swap', page: 'hub', src: 'hero-spike/ai-off.png', mid: true },
  { k: 'fly', to: 'hub', d: 0.8, route: 'c4' },
  // AI is turned on right on Attribution, from the Recommendation Cards widget (Figma 1:66102), then the widget
  // shows the processing tracker (1:67240). No trip out.
  { k: 'move', to: [752, 367], d: 0.35 }, { k: 'click' }, { k: 'swap', page: 'hub', src: 'hero-spike/recs-processing.png' },
  { k: 'wait', d: 0.5 },
  { k: 'end' },
]
// short: open the sheet, one pick fills it (both events chosen, the warning), Save
const SHEET_FULL_START = SCRIPT_FULL.findIndex((s) => s.k === 'sheet' && s.show)
const SHEET_FULL_END = SCRIPT_FULL.findIndex((s) => s.k === 'sheet' && !s.show)
const SCRIPT: Step[] = TITLE !== 'short' ? SCRIPT_FULL : [
  ...SCRIPT_FULL.slice(0, SHEET_FULL_START + 1),
  { k: 'wait', d: 0.2 },
  { k: 'move', to: inSheet([354, 476]), d: 0.3 }, { k: 'click' }, { k: 'sheetState', src: 'hero-spike/sheet-filled.png' }, { k: 'wait', d: 0.35 },
  { k: 'move', to: inSheet([1432, 883]), d: 0.3 }, { k: 'click' },
  ...SCRIPT_FULL.slice(SHEET_FULL_END),
]
const CLICK = 0.12
const PULL = 1.8 // the final pull-back to the whole map
const TILT = 2.1
const DRAWER_IN = 0.32

// compile the script into timelines
interface Flight { t0: number; t1: number; from: PageId; to: PageId; route: RouteId }
const cursorKeys: { t: number; page: PageId; p: V2 }[] = []
const clicks: number[] = []
const flights: Flight[] = []
const drawers: Record<'d1', { show: number; hide: number }> = { d1: { show: 1e9, hide: 1e9 } }
const swaps: { page: PageId; t: number; src: string }[] = []
const sheet = { show: 1e9, hide: 1e9, states: [] as { t: number; src: string }[] }
let typing = { t0: 1e9, t1: 1e9 }
let T_END = 0
{
  let t = 0, page: PageId = 'hub', pos: V2 = [1120, 780], pendingMid: { page: PageId; src: string }[] = []
  let pace = TITLE === 'short' ? 0.62 : 1, accel = false
  cursorKeys.push({ t: 0, page, p: pos })
  for (const s of SCRIPT) {
    if (s.k === 'accel') accel = true
    const d = 'd' in s ? s.d * pace : 0
    if (s.k === 'wait') t += d
    if (s.k === 'move') { cursorKeys.push({ t, page, p: pos }); t += d; pos = s.to; cursorKeys.push({ t, page, p: pos }) }
    if (s.k === 'click') { clicks.push(t); t += CLICK }
    if (s.k === 'drawer') drawers[s.id][s.show ? 'show' : 'hide'] = t
    if (s.k === 'sheet') sheet[s.show ? 'show' : 'hide'] = t
    if (s.k === 'sheetState') sheet.states.push({ t, src: s.src })
    if (s.k === 'type') { typing = { t0: t, t1: t + s.d }; t += s.d }
    if (s.k === 'swap') { if (s.mid) pendingMid.push({ page: s.page, src: s.src }); else swaps.push({ page: s.page, t, src: s.src }) }
    if (s.k === 'fly') {
      flights.push({ t0: t, t1: t + d, from: page, to: s.to, route: s.route })
      for (const m of pendingMid) swaps.push({ ...m, t: t + d / 2 })
      pendingMid = []
      if (accel) pace = Math.max(TITLE === 'short' ? 0.4 : 0.5, pace * 0.86)
      cursorKeys.push({ t, page, p: pos }); t += d; page = s.to; cursorKeys.push({ t, page, p: pos })
    }
    if (s.k === 'end') T_END = t
  }
}
const T_PULL = T_END
const T_TILT = T_PULL + PULL - 0.2
const T_CARD = T_TILT + 0.8

// ---------- small math ----------
type M4 = Float32Array
const mul = (a: M4, b: M4): M4 => {
  const o = new Float32Array(16)
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    let s = 0
    for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]
    o[c * 4 + r] = s
  }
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
const FOV = 30
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180)
const persp = (aspect: number, near: number, far: number, shiftX: number): M4 => {
  const f = 1 / TAN, m = new Float32Array(16)
  m[0] = f / aspect; m[5] = f; m[10] = (far + near) / (near - far); m[11] = -1; m[14] = (2 * far * near) / (near - far)
  m[8] = -shiftX
  return m
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x))
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
/** Transport: a gentle lift-off, quick middle, long landing. */
const travel = (x: number) => { x = clamp01(x); return x < 0.42 ? 0.42 * Math.pow(x / 0.42, 2.4) : 0.42 + 0.58 * (1 - Math.pow(1 - (x - 0.42) / 0.58, 3)) }
const glide = (x: number) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2 }
/** The cursor's move: the decks' ease (quick out, long settle). */
const deckEase = (x: number) => 1 - Math.pow(1 - clamp01(x), 3.2)
const settle = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)

// ---------- connectors: rounded corners, hops over earlier lines ----------
/** Line color: one bright color per destination, out and back (Kyle's pick, 2026-12-10). ?lines=white or amber to compare. */
const LINES = new URLSearchParams(location.search).get('lines') ?? 'trips'
const hex = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number]
const TRIP_COLORS: Record<RouteId, string> = { c1: '#3fe0ff', c2: '#3fe0ff', c3: '#b6ff4d', c4: '#b6ff4d' }
const LINE_COLOR = (id: RouteId) => hex(LINES === 'amber' ? '#ffcf33' : LINES === 'trips' ? TRIP_COLORS[id] : '#ffffff')
const CORNER = 70, HOP = 26, STEP = 8
interface Conn { id: RouteId; first: number; count: number; len: number; cum: number[]; pts: V2[]; end: V2; dir: V2 }
function buildConnectors() {
  const order: RouteId[] = ['c1', 'c2', 'c3', 'c4']
  const done: V2[][] = []
  const all: { x: number; y: number; nx: number; ny: number }[] = []
  const conns: Conn[] = []
  for (const id of order) {
    const r = R[id]
    // crossings with earlier routes (axis-aligned segments): where this one hops
    const hopsOn = (a: V2, b: V2) => {
      const out: number[] = []
      for (const o of done) for (let i = 1; i < o.length; i++) {
        const c = o[i - 1], d = o[i]
        const horiz = a[1] === b[1], oVert = c[0] === d[0]
        if (horiz && oVert) {
          const x = c[0], y = a[1]
          if (x > Math.min(a[0], b[0]) + CORNER && x < Math.max(a[0], b[0]) - CORNER && y > Math.min(c[1], d[1]) && y < Math.max(c[1], d[1])) out.push(Math.abs(x - a[0]))
        } else if (!horiz && !oVert) {
          const y = c[1], x = a[0]
          if (y > Math.min(a[1], b[1]) + CORNER && y < Math.max(a[1], b[1]) - CORNER && x > Math.min(c[0], d[0]) && x < Math.max(c[0], d[0])) out.push(Math.abs(y - a[1]))
        }
      }
      return out.sort((p, q) => p - q)
    }
    const pts: V2[] = []
    for (let i = 1; i < r.length; i++) {
      const a = r[i - 1], b = r[i]
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L
      const cutA = i > 1 ? CORNER : 0, cutB = i < r.length - 1 ? CORNER : 0
      const hops = hopsOn(a, b)
      let s = cutA
      // a hop lifts a horizontal run up (−y) and bows a vertical run right (+x)
      const push = (d: number, lift = 0) => pts.push(uy === 0 ? [a[0] + ux * d, a[1] - lift] : [a[0] + lift, a[1] + uy * d])
      for (const h of hops) {
        for (; s < h - HOP; s += STEP) push(s)
        for (let k = 0; k <= 10; k++) { const ang = Math.PI * (k / 10); push(h - HOP * Math.cos(ang), HOP * Math.sin(ang)) }
        s = h + HOP
      }
      for (; s <= L - cutB; s += STEP) push(s)
      push(L - cutB)
      // the rounded corner into the next segment
      if (i < r.length - 1) {
        const c = r[i + 1], M = Math.hypot(c[0] - b[0], c[1] - b[1]), vx = (c[0] - b[0]) / M, vy = (c[1] - b[1]) / M
        const p0: V2 = [b[0] - ux * CORNER, b[1] - uy * CORNER], p2: V2 = [b[0] + vx * CORNER, b[1] + vy * CORNER]
        for (let k = 1; k < 10; k++) { const u = k / 10, w = 1 - u; pts.push([w * w * p0[0] + 2 * w * u * b[0] + u * u * p2[0], w * w * p0[1] + 2 * w * u * b[1] + u * u * p2[1]]) }
      }
    }
    // stop short of the page edge so the arrowhead's tip lands on it
    const last = r[r.length - 1], prev = r[r.length - 2]
    const dl = Math.hypot(last[0] - prev[0], last[1] - prev[1]), dir: V2 = [(last[0] - prev[0]) / dl, (last[1] - prev[1]) / dl]
    pts[pts.length - 1] = [last[0] - dir[0] * 12, last[1] - dir[1] * 12]
    const cum = [0]
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
    const first = all.length
    pts.forEach((p, i) => {
      const q = pts[Math.max(0, i - 1)], s2 = pts[Math.min(pts.length - 1, i + 1)]
      let tx = s2[0] - q[0], ty = s2[1] - q[1]; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl
      all.push({ x: p[0], y: p[1], nx: -ty, ny: tx })
    })
    conns.push({ id, first, count: pts.length, len: cum[cum.length - 1], cum, pts, end: last, dir })
    done.push(r)
  }
  return { conns, all }
}
const CONN = buildConnectors()

// ---------- GL ----------
const PLATE_VS = `#version 300 es
in vec2 aPos; uniform mat4 uM; uniform vec2 uC; uniform vec2 uS; uniform float uZ; out vec2 vP; out float vY;
void main(){ vP = aPos * uS; vY = uC.y + vP.y; gl_Position = uM * vec4(uC + vP, uZ, 1.0); }`
const PLATE_FS = `#version 300 es
precision highp float; in vec2 vP; in float vY; uniform float uClipY; uniform vec2 uS; uniform sampler2D uTex; uniform sampler2D uTex2; uniform float uOpacity; uniform float uBright;
uniform int uMode; uniform float uR; uniform float uR2; uniform vec3 uColor; uniform vec4 uWipe; uniform float uWipeP; out vec4 o;
float sd(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q,0.0)) + min(max(q.x,q.y),0.0) - r; }
void main(){
  if (vY < uClipY) discard; // a sheet rising from the bottom of its page doesn't show below the page
  if (uMode == 4) { // the dot grid the map sits on, in world px (the quad is centered on the map)
    const float CELL = 56.0;
    vec2 idx = floor(vP / CELL + 0.5), g = vP - idx * CELL;
    float d = length(g);
    bool major = mod(abs(idx.x), 5.0) < 0.5 && mod(abs(idx.y), 5.0) < 0.5;
    float r = major ? 2.6 : 1.6, aa = fwidth(d), rr = max(r, aa * (major ? 1.1 : 0.75));
    float a = 1.0 - smoothstep(rr - aa * 0.5, rr + aa * 0.5, d);
    // pulled back, the small dots thin out (they'd turn to haze) and the every-fifth dots hold at about a pixel
    if (!major) a *= min(1.0, (r * r) / (rr * rr));
    float fade = 1.0 - smoothstep(2600.0, 4300.0, length(vP * vec2(0.62, 1.0)));
    o = vec4(1.0, 1.0, 1.0, a * (major ? 0.32 : 0.15) * fade * uOpacity); return;
  }
  if (uMode == 1) { float d = sd(vP, uS*0.5 - 160.0, 40.0); o = vec4(0,0,0, exp(-max(d,0.0)/70.0) * 0.55 * uOpacity); return; }
  if (uMode == 3) { float d = sd(vP, uS*0.5, uR); float aa = fwidth(d); o = vec4(uColor, (1.0 - smoothstep(-aa, aa, d)) * uOpacity); return; }
  if (uMode == 2) { // ring: outer radius uS.x/2, inner uR2
    float r = length(vP), aa = fwidth(r);
    float a = (1.0 - smoothstep(uS.x*0.5 - aa, uS.x*0.5 + aa, r)) * smoothstep(uR2 - aa, uR2 + aa, r);
    o = vec4(uColor, a * uOpacity); return;
  }
  float d = sd(vP, uS*0.5, uR); float aa = fwidth(d);
  vec2 uv = vec2(vP.x/uS.x + 0.5, -vP.y/uS.y + 0.5);
  vec2 px = uv * uS; // page px, y-down
  vec4 c = texture(uTex, uv);
  // a second state: shown where the wipe has reached (typing) or everywhere when uWipeP >= 2
  bool inWipe = px.x >= uWipe.x && px.x <= mix(uWipe.x, uWipe.z, clamp(uWipeP, 0.0, 1.0)) && px.y >= uWipe.y && px.y <= uWipe.w;
  if (uWipeP >= 2.0 || inWipe) c = texture(uTex2, uv);
  o = vec4(c.rgb * uBright, (1.0 - smoothstep(-aa, aa, d)) * uOpacity);
}`
const LINE_VS = `#version 300 es
in vec2 aPos; in vec2 aN; in float aSide; uniform mat4 uM; uniform float uZ; uniform float uW; out float vSide;
void main(){ vSide = aSide; gl_Position = uM * vec4(aPos + aN * aSide * uW, uZ, 1.0); }`
const LINE_FS = `#version 300 es
precision highp float; in float vSide; uniform vec3 uColor; uniform float uAlpha; out vec4 o;
void main(){ float aa = fwidth(vSide); o = vec4(uColor, uAlpha * (1.0 - smoothstep(1.0 - aa*1.5, 1.0, abs(vSide)))); }`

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

// ---------- camera (deterministic: a function of time) ----------
/** Head-on on a page: the whole page with a little dark around it, so you can tell it sits in a space. */
const TRIP_ZOOM = TITLE === 'first' ? 2.5 : 1 // first: the trip plays smaller, on the right, beside the title
const TRIP_SHIFT = TITLE === 'first' ? 0.64 : 0
const headOnH = (aspect: number) => Math.max(PAGE.h, PAGE.w / aspect) * 1.07 * TRIP_ZOOM
interface Cam { x: number; y: number; h: number; yaw: number; pitch: number }
function camAt(t: number, aspect: number): Cam {
  const H0 = headOnH(aspect)
  let page: PageId = 'hub'
  for (const f of flights) {
    if (t < f.t0) break
    if (t <= f.t1) {
      const a = PAGES[f.from].at, b = PAGES[f.to].at, u = (t - f.t0) / (f.t1 - f.t0), k = travel(u)
      const dx = b[0] - a[0], dy = b[1] - a[1]
      const peak = Math.max((Math.abs(dy) + PAGE.h) * 1.12, ((Math.abs(dx) + PAGE.w) / aspect) * 1.12, H0 * 1.25)
      const lift = Math.pow(Math.sin(Math.PI * clamp01(u)), 0.85)
      return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), h: lerp(H0, peak, lift), yaw: -Math.sign(dx) * 7 * lift, pitch: Math.sign(dy) * 5 * lift }
    }
    page = f.to
  }
  const p = PAGES[page].at
  // the final pull-back to the whole map
  const k = glide((t - T_PULL) / PULL)
  const wide = Math.max(3482 * 1.14, (5512 / aspect) * 1.1)
  return { x: lerp(p[0], 0, k), y: lerp(p[1], 0, k), h: lerp(H0, wide, k), yaw: 0, pitch: 0 }
}

document.documentElement.classList.add(`title-${TITLE}`)
export function startHeroMap(canvas: HTMLCanvasElement, cursorEl: HTMLElement, rippleEl: HTMLElement, onCard: (show: boolean) => void) {
  const gl = canvas.getContext('webgl2', { antialias: true })!
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  const plate = program(gl, PLATE_VS, PLATE_FS)
  const line = program(gl, LINE_VS, LINE_FS)

  const quadVao = gl.createVertexArray()!
  gl.bindVertexArray(quadVao)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(plate.p, 'aPos')
  gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  // connector ribbons: each point twice (both sides), y flipped to GL
  const lineVao = gl.createVertexArray()!
  gl.bindVertexArray(lineVao)
  const vb = new Float32Array(CONN.all.length * 10)
  CONN.all.forEach((p, i) => vb.set([p.x, -p.y, p.nx, -p.ny, 1, p.x, -p.y, p.nx, -p.ny, -1], i * 10))
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, vb, gl.STATIC_DRAW)
  const lp = gl.getAttribLocation(line.p, 'aPos'), ln = gl.getAttribLocation(line.p, 'aN'), ls = gl.getAttribLocation(line.p, 'aSide')
  gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 20, 0)
  gl.enableVertexAttribArray(ln); gl.vertexAttribPointer(ln, 2, gl.FLOAT, false, 20, 8)
  gl.enableVertexAttribArray(ls); gl.vertexAttribPointer(ls, 1, gl.FLOAT, false, 20, 16)
  // arrowheads: rebuilt per frame (six triangles)
  const headVao = gl.createVertexArray()!
  gl.bindVertexArray(headVao)
  const headBuf = gl.createBuffer()!
  gl.bindBuffer(gl.ARRAY_BUFFER, headBuf); gl.bufferData(gl.ARRAY_BUFFER, 6 * 3 * 5 * 4, gl.DYNAMIC_DRAW)
  gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 20, 0)
  gl.enableVertexAttribArray(ln); gl.vertexAttribPointer(ln, 2, gl.FLOAT, false, 20, 8)
  gl.enableVertexAttribArray(ls); gl.vertexAttribPointer(ls, 1, gl.FLOAT, false, 20, 16)

  const q = new URLSearchParams(location.search)
  const speed = Number(q.get('speed') ?? 1) || 1
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('reduced-motion')
  let t = reduced ? 60 : Number(q.get('at') ?? 0)
  // ?at is a one-shot review jump: drop it from the address so a refresh plays from the top
  if (q.has('at')) { q.delete('at'); history.replaceState(null, '', location.pathname + (q.size ? `?${q}` : '') + location.hash) }
  let paused = false
  let tex: Record<string, WebGLTexture> = {}
  let cardShown = false

  function draw() {
    const dpr = Math.min(devicePixelRatio, 2)
    const cssW = canvas.clientWidth, cssH = canvas.clientHeight
    const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr)
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
    gl.viewport(0, 0, W, H)
    gl.clearColor(PAGE_BG[0], PAGE_BG[1], PAGE_BG[2], 1); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
    const aspect = W / H

    const cam = camAt(t, aspect)
    const k = glide((t - T_TILT) / TILT)
    const viewH = lerp(cam.h, cam.h * 0.95, k)
    const dist = viewH / 2 / TAN
    // the transport's bank (around the camera's center) and the final tilt (Tiled's angles, around the map's center)
    const bank = mul(mul(trans(cam.x, -cam.y, 0), mul(rot('y', cam.yaw), rot('x', cam.pitch))), trans(-cam.x, cam.y, 0))
    const tilt = mul(rot('z', 4 * k), mul(rot('y', 16 * k), rot('x', -7 * k)))
    const view = mul(trans(-cam.x, cam.y, -dist), mul(bank, tilt))
    const M = mul(persp(aspect, dist * 0.15, dist * 8, lerp(TRIP_SHIFT, 0.55, k)), view) // the tilted map sits right, clear of the title
    const wk = Math.pow(viewH / 1000, 0.62) // lines stay readable as the camera pulls back

    // ---- pages ----
    gl.useProgram(plate.p); gl.bindVertexArray(quadVao)
    gl.uniformMatrix4fv(plate.u('uM'), false, M); gl.uniform1f(plate.u('uR'), 14)
    gl.uniform1f(plate.u('uClipY'), -1e9); gl.uniform1i(plate.u('uTex'), 0); gl.uniform1i(plate.u('uTex2'), 1)
    const plateAt = (at: V2, size: { w: number; h: number }, z: number, opacity: number, mode: number, bright = 1) => {
      if (opacity <= 0.001) return
      const pad = mode === 1 ? 320 : 0
      gl.uniform2f(plate.u('uC'), at[0], -(at[1] + (mode === 1 ? 40 : 0)))
      gl.uniform2f(plate.u('uS'), size.w + pad, size.h + pad)
      gl.uniform1f(plate.u('uZ'), z); gl.uniform1f(plate.u('uOpacity'), opacity); gl.uniform1f(plate.u('uBright'), bright)
      gl.uniform1i(plate.u('uMode'), mode)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    }
    const bind = (a: string, b?: string, wipe?: [number, number, number, number], p = 0) => {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[a])
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[b ?? a])
      gl.uniform4f(plate.u('uWipe'), ...(wipe ?? [0, 0, 0, 0])); gl.uniform1f(plate.u('uWipeP'), b ? p : 0)
    }
    // which page we're on (for brightness): pages you've been to stay lit, ones you haven't are dim shapes in the dark
    const visited = (id: PageId) => id === 'hub' || flights.some((f) => f.to === id && t >= f.t0 + (f.t1 - f.t0) * 0.5)
    const srcAt = (id: PageId) => { let s = PAGES[id].src; for (const w of swaps) if (w.page === id && t >= w.t) s = w.src; return s }
    plateAt([0, 0], { w: 9200, h: 7200 }, -3, 1, 4) // the grid
    for (const id of Object.keys(PAGES) as PageId[]) {
      const { at } = PAGES[id]
      plateAt(at, PAGE, -1, 1, 1)
      bind(srcAt(id))
      const firstVisit = flights.find((f) => f.to === id)
      const lit = id === 'hub' ? 1 : firstVisit ? settle((t - (firstVisit.t0 + (firstVisit.t1 - firstVisit.t0) * 0.35)) / 0.5) : 0
      plateAt(at, PAGE, 0, 1, 0, lerp(0.22, 1, visited(id) ? 1 : lit))
    }
    // drawers: slide in from their page's right edge, back out on Save
    const drawer = (id: 'd1', page: PageId, src: string, src2?: string) => {
      const d = drawers[id], inK = settle((t - d.show) / DRAWER_IN), outK = glide((t - d.hide) / 0.28)
      const vis = inK * (1 - outK)
      if (vis <= 0.001) return
      const at = world(page, [DRAWER_X + DRAWER.w / 2, PAGE.h / 2])
      const dx = (1 - inK) * DRAWER.w * 0.7 + outK * DRAWER.w * 0.7
      // the page behind dims a little, like the product's scrim
      gl.uniform3f(plate.u('uColor'), 0, 0, 0)
      plateAt(PAGES[page].at, PAGE, 1, vis * 0.28, 3)
      plateAt([at[0] + dx, at[1]], DRAWER, 2, vis, 1)
      const p = src2 ? Math.floor(clamp01((t - typing.t0) / (typing.t1 - typing.t0)) * 18) / 18 : 0
      bind(src, src2, [32, 118, 199, 146], p) // the name field's text area, inside its focus ring
      plateAt([at[0] + dx, at[1]], DRAWER, 3, vis, 0)
    }
    drawer('d1', 'events', 'hero-spike/event-drawer-empty.png', 'hero-spike/event-drawer-filled.png')
    // the Manage conversions sheet: rises from the bottom of the page (clipped to it), back down on Save
    {
      const inK = settle((t - sheet.show) / 0.42), outK = glide((t - sheet.hide) / 0.32), vis = inK * (1 - outK)
      if (vis > 0.001) {
        let src = 'hero-spike/sheet-empty.png'
        for (const st of sheet.states) if (t >= st.t) src = st.src
        const at = world('hub', [SHEET.w / 2, SHEET.top + SHEET.h / 2])
        const dy = (1 - inK) * SHEET.h + outK * SHEET.h
        gl.uniform1f(plate.u('uClipY'), -(PAGES.hub.at[1] + PAGE.h / 2))
        gl.uniform3f(plate.u('uColor'), 0, 0, 0)
        plateAt(PAGES.hub.at, PAGE, 1, vis * 0.32, 3)
        plateAt([at[0], at[1] + dy], SHEET, 2, 0.6, 1)
        bind(src)
        plateAt([at[0], at[1] + dy], SHEET, 3, 1, 0)
        gl.uniform1f(plate.u('uClipY'), -1e9)
      }
    }

    // ---- connectors ----
    // Drawn opaque: a faded line is a color mixed toward the page, not a see-through one, so where a line's own
    // corners, its arrowhead or its start dot overlap, nothing doubles up. They only ever sit on the dark backdrop.
    const ink = (a: number, base: [number, number, number]) => PAGE_BG.map((c, i) => lerp(c, base[i], a)) as [number, number, number]
    gl.useProgram(line.p); gl.bindVertexArray(lineVao)
    gl.uniformMatrix4fv(line.u('uM'), false, M); gl.uniform1f(line.u('uZ'), 10); gl.uniform1f(line.u('uAlpha'), 1)
    const lw = 1.9 * wk
    gl.uniform1f(line.u('uW'), lw)
    const heads: number[] = [], headInk: [number, number, number][] = [], dots: { at: V2; ink: [number, number, number]; pop: number }[] = []
    const pull = glide((t - T_PULL) / (PULL * 0.6))
    CONN.conns.forEach((c) => {
      const f = flights.find((x) => x.route === c.id)!
      const clickT = clicks.filter((x) => x <= f.t0 + 1e-6).pop() ?? f.t0
      if (t < clickT) return
      const prog = travel((t - f.t0) / (f.t1 - f.t0) * 1.08)
      const next = flights[flights.indexOf(f) + 1]
      // the live one is bright; once the next trip starts it settles back; on the pull-back they all even out
      const settled = next ? glide((t - next.t0) / 0.4) : 0
      const col = ink(lerp(lerp(1, 0.5, settled), 0.8, pull), LINE_COLOR(c.id))
      dots.push({ at: c.pts[0], ink: col, pop: settle((t - clickT) / 0.3) })
      if (prog <= 0) return
      const L = prog * c.len
      let n = 0
      while (n < c.count - 1 && c.cum[n + 1] <= L) n++
      gl.uniform3f(line.u('uColor'), ...col)
      gl.drawArrays(gl.TRIANGLE_STRIP, c.first * 2, (n + 1) * 2)
      if (prog >= 0.999) {
        // arrowhead, tip on the page edge; the line runs into it, so there's no seam
        const s = 10 * wk, l = 20 * wk, [ex, ey] = c.end, [dx, dy] = c.dir
        const bx = ex - dx * l, by = ey - dy * l
        heads.push(ex, -ey, 0, 0, 0, bx - dy * s, -(by + dx * s), 0, 0, 0, bx + dy * s, -(by - dx * s), 0, 0, 0)
        headInk.push(col)
      }
    })
    if (heads.length) {
      gl.bindVertexArray(headVao); gl.bindBuffer(gl.ARRAY_BUFFER, headBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(heads))
      gl.uniform1f(line.u('uW'), 0)
      headInk.forEach((col, h) => { gl.uniform3f(line.u('uColor'), ...col); gl.drawArrays(gl.TRIANGLES, h * 3, 3) })
    }
    // a solid dot where each trip leaves the page, sized off the line so it reads as its start (never bigger than the
    // gap between nav items, so neighbors don't touch)
    gl.useProgram(plate.p); gl.bindVertexArray(quadVao)
    for (const d of dots) {
      const size = Math.min(lw * 4.2, 34) * (0.5 + 0.5 * d.pop)
      gl.uniform3f(plate.u('uColor'), ...d.ink); gl.uniform1f(plate.u('uR2'), 0)
      plateAt(d.at, { w: size, h: size }, 11, d.pop > 0 ? 1 : 0, 2)
    }

    // ---- cursor (screen space, same scale as the page it's on) ----
    const sc = cssH / headOnH(aspect) // css px per page px when head-on
    // where the cursor is at time x, in screen px
    const cursorAt = (x: number): V2 => {
      let key = cursorKeys[0], nextKey = cursorKeys[0]
      for (let i = 0; i < cursorKeys.length; i++) { if (cursorKeys[i].t <= x) { key = cursorKeys[i]; nextKey = cursorKeys[i + 1] ?? key } }
      let lx = key.p[0], ly = key.p[1]
      if (nextKey !== key && nextKey.page === key.page && nextKey.t > key.t) {
        const u = deckEase((x - key.t) / (nextKey.t - key.t))
        const dx = nextKey.p[0] - key.p[0], dy = nextKey.p[1] - key.p[1], arc = Math.sin(Math.PI * u) * 0.08
        lx = key.p[0] + dx * u - dy * arc; ly = key.p[1] + dy * u + dx * arc
      }
      return [cssW / 2 + (TRIP_SHIFT * cssW) / 2 + (lx - PAGE.w / 2) * sc, cssH / 2 + (ly - PAGE.h / 2) * sc]
    }
    const [sx, sy] = cursorAt(t)
    const lastClick = clicks.filter((c) => c <= t).pop() ?? -9
    const press = t - lastClick < CLICK ? 0.86 : 1
    const vis = settle((t - 0.15) / 0.35) * (1 - settle((t - (T_END - 0.1)) / 0.3))
    cursorEl.style.transform = `translate(${sx}px, ${sy}px) scale(${(sc * 1.45 * press).toFixed(3)})`
    cursorEl.style.opacity = String(vis)
    const rp = (t - lastClick) / 0.5
    rippleEl.style.opacity = rp >= 0 && rp < 1 ? String((1 - rp) * 0.9 * vis) : '0'
    const [rx, ry] = cursorAt(lastClick) // the ripple stays where the click happened
    rippleEl.style.transform = `translate(${rx}px, ${ry}px) scale(${(sc * 1.45 * (0.3 + rp * 1.1)).toFixed(3)})`

    const show = TITLE === 'first' || t >= T_CARD
    if (show !== cardShown) { cardShown = show; onCard(show) }
  }

  // draw only while something moves
  const END = T_TILT + TILT + 0.6
  let last = performance.now(), raf = 0
  const frame = (now: number) => {
    raf = 0
    const dt = Math.min(0.05, (now - last) / 1000); last = now
    if (!paused) t += dt * speed
    draw()
    if (!paused && t < END && !document.hidden) raf = requestAnimationFrame(frame)
  }
  const wake = () => { if (!raf && Object.keys(tex).length) { last = performance.now(); raf = requestAnimationFrame(frame) } }
  const srcs = new Set<string>([...Object.values(PAGES).map((p) => p.src), ...swaps.map((s) => s.src), 'hero-spike/event-drawer-empty.png', 'hero-spike/event-drawer-filled.png', ...['empty', 'open', 'one', 'two', 'filled'].map((x) => `hero-spike/sheet-${x}.png`)])
  Promise.all([...srcs].map((src) => loadTex(gl, src, aniso).then((tx) => [src, tx] as const))).then((list) => { tex = Object.fromEntries(list); wake() })
  addEventListener('keydown', (e) => {
    if (e.key === 'r' || e.key === 'R') { t = 0; wake() }
    if (e.key === ' ') { paused = !paused; e.preventDefault(); wake() }
    else if (e.key !== 'r' && e.key !== 'R') skip()
  })
  // last: any click or key before the title jumps to the end frame (R and Space stay review keys)
  function skip() { if (TITLE === 'last' && t < T_CARD) { t = T_CARD; wake() } }
  addEventListener('pointerdown', skip)
  addEventListener('resize', wake)
  document.addEventListener('visibilitychange', wake)
  ;(window as unknown as { heroMap: object }).heroMap = { get t() { return t }, get drawing() { return raf !== 0 }, times: { T_END, T_PULL, T_TILT, T_CARD, flights, clicks }, seek: (x: number) => { t = x; wake() } }
}
