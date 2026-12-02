// The meadow, as one SVG string drawn from the context fill (0 to 1).
// Pure: no engine calls, so the same function renders the previews.

export type Phase = 'dusk' | 'twilight' | 'night' | 'sync'

export const MIN_FLIES = 6
export const MAX_FLIES = 140

export function phaseOf(fill: number): Phase {
  if (fill < 0.3) return 'dusk'
  if (fill < 0.7) return 'twilight'
  if (fill < 0.85) return 'night'
  return 'sync'
}

export function fliesFor(fill: number): number {
  return Math.round(MIN_FLIES + (MAX_FLIES - MIN_FLIES) * Math.pow(clamp(fill), 1.15))
}

const W = 1600
const H = 1000

export function clamp(n: number, lo = 0, hi = 1): number {
  return Math.min(hi, Math.max(lo, n))
}

// A seeded random, so firefly 12 is always in the same place and a redraw
// only adds new ones rather than shuffling the meadow.
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function mix(a: string, b: string, t: number): string {
  const p = (c: string) => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))
  const x = p(a)
  const y = p(b)
  return '#' + x.map((v, i) => Math.round(v + ((y[i] ?? v) - v) * clamp(t)).toString(16).padStart(2, '0')).join('')
}

export const r1 = (n: number) => Math.round(n * 10) / 10

// Fixed layout, made once.
const FLIES = (() => {
  const rand = rng(7)
  return Array.from({ length: MAX_FLIES }, () => ({
    x: r1(rand() * W),
    y: r1(H * 0.4 + rand() * H * 0.56),
    r: r1(13 + rand() * 12),
    drift: Math.floor(rand() * 6),
    blink: Math.floor(rand() * 6),
  }))
})()

export const STARS = (() => {
  const rand = rng(11)
  return Array.from({ length: 80 }, () => ({
    x: r1(rand() * W),
    y: r1(rand() * H * 0.5),
    r: r1(0.6 + rand() * 1.4),
    tw: Math.floor(rand() * 3),
  }))
})()

export function hill(base: number, a1: number, f1: number, a2: number, f2: number, shift: number): string {
  let d = `M0 ${H}`
  for (let x = 0; x <= W; x += 40) {
    d += `L${x} ${r1(base - Math.sin((x + shift) / f1) * a1 - Math.sin((x + shift) / f2) * a2)}`
  }
  return d + `L${W} ${H}Z`
}

const HILL_FAR = hill(H * 0.72, 30, 210, 10, 70, 0)
const HILL_NEAR = hill(H * 0.84, 22, 150, 8, 55, 400)

// Three interleaved bundles of grass, each swaying on its own beat.
const GRASS = (() => {
  const rand = rng(23)
  const out = ['', '', '']
  for (let x = -10, i = 0; x < W + 10; x += 7, i++) {
    const h = 30 + rand() * 70
    const lean = (rand() - 0.5) * 16
    out[i % 3] += `M${x} ${H + 2}Q${r1(x + lean * 0.3)} ${r1(H - h * 0.55)} ${r1(x + lean)} ${r1(H - h)}`
  }
  return out
})()

const FLOWERS = (() => {
  const rand = rng(31)
  return Array.from({ length: 26 }, () => ({ x: r1(rand() * W), y: r1(H - 14 - rand() * 50), r: r1(1.6 + rand() * 1.6) }))
})()

// Slow, gentle motion only: the quickest blink is about 2.6 s a cycle.
const STYLE = `
.d0{animation:d0 19s ease-in-out infinite alternate}
.d1{animation:d1 23s ease-in-out infinite alternate}
.d2{animation:d2 17s ease-in-out infinite alternate}
.d3{animation:d3 27s ease-in-out infinite alternate}
.d4{animation:d4 21s ease-in-out infinite alternate}
.d5{animation:d5 25s ease-in-out infinite alternate}
@keyframes d0{to{transform:translate(60px,-34px)}}
@keyframes d1{to{transform:translate(-48px,-22px)}}
@keyframes d2{to{transform:translate(34px,28px)}}
@keyframes d3{to{transform:translate(-70px,18px)}}
@keyframes d4{to{transform:translate(22px,-46px)}}
@keyframes d5{to{transform:translate(-30px,40px)}}
.b0{animation:bl 2.8s ease-in-out infinite}
.b1{animation:bl 3.6s ease-in-out -1.2s infinite}
.b2{animation:bl 4.4s ease-in-out -2.6s infinite}
.b3{animation:bl 3.1s ease-in-out -0.7s infinite}
.b4{animation:bl 5.2s ease-in-out -3.9s infinite}
.b5{animation:bl 4s ease-in-out -1.9s infinite}
.sy .fl{animation:sy 3.4s ease-in-out infinite}
@keyframes bl{0%,100%{opacity:.25}55%{opacity:.3}70%{opacity:1}85%{opacity:.45}}
@keyframes sy{0%,100%{opacity:.3}50%{opacity:1}}
.t0{animation:tw 4s ease-in-out infinite}
.t1{animation:tw 6s ease-in-out -2s infinite}
.t2{animation:tw 5s ease-in-out -4s infinite}
@keyframes tw{50%{opacity:.35}}
.g{transform-origin:50% 100%}
.g0{animation:sw 7s ease-in-out infinite alternate}
.g1{animation:sw 9s ease-in-out -3s infinite alternate}
.g2{animation:sw 8s ease-in-out -5s infinite alternate}
@keyframes sw{from{transform:skewX(-2.2deg)}to{transform:skewX(2.2deg)}}
`

export function buildScene(fillIn: number): string {
  const fill = clamp(fillIn)
  const phase = phaseOf(fill)
  const night = clamp((fill - 0.3) / 0.7)
  const moon = clamp((fill - 0.6) / 0.25)
  const sun = clamp(1 - fill / 0.45)

  const skyTop = mix('#3b2f5c', '#0b0e22', fill)
  const skyMid = mix('#8a5d7a', '#18203d', fill)
  const skyLow = mix('#d39479', '#1f2a46', fill)
  const hillFar = mix('#4c4560', '#131a2c', fill)
  const hillNear = mix('#33402f', '#0e1610', fill)
  const grass = mix('#26331f', '#08100a', fill)
  const flower = mix('#f3e3c8', '#9aa3c4', fill)

  const count = fliesFor(fill)
  const flies = FLIES.slice(0, count)
    .map(f => `<g class="d${f.drift}"><circle class="fl b${f.blink}" cx="${f.x}" cy="${f.y}" r="${f.r}" opacity=".7"/></g>`)
    .join('')

  const stars =
    night > 0
      ? `<g fill="#fff8e7" opacity="${r1(night)}">` +
        STARS.map(s => `<circle class="t${s.tw}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join('') +
        '</g>'
      : ''

  const moonY = r1(330 - moon * 160)
  const moonSvg =
    moon > 0
      ? `<g opacity="${r1(moon)}"><circle cx="1290" cy="${moonY}" r="150" fill="url(#mg)"/>` +
        `<circle cx="1290" cy="${moonY}" r="40" fill="#fff4d6"/>` +
        `<circle cx="1306" cy="${r1(moonY - 8)}" r="36" fill="${skyTop}" opacity=".9"/></g>`
      : ''

  const sunSvg = sun > 0 ? `<ellipse cx="380" cy="${H * 0.72}" rx="620" ry="260" fill="url(#sg)" opacity="${r1(sun)}"/>` : ''

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${STYLE}</style>` +
    '<defs>' +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".6" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient>` +
    '<radialGradient id="fg"><stop offset="0" stop-color="#fff6c2"/><stop offset=".14" stop-color="#ffe08a" stop-opacity=".95"/><stop offset=".38" stop-color="#f5c46b" stop-opacity=".38"/><stop offset="1" stop-color="#f5c46b" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="mg"><stop offset="0" stop-color="#fff6dc" stop-opacity=".55"/><stop offset="1" stop-color="#fff6dc" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="sg"><stop offset="0" stop-color="#ffc58f" stop-opacity=".75"/><stop offset="1" stop-color="#ffc58f" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    sunSvg +
    stars +
    moonSvg +
    `<path d="${HILL_FAR}" fill="${hillFar}"/>` +
    `<path d="${HILL_NEAR}" fill="${hillNear}"/>` +
    `<g fill="url(#fg)"${phase === 'sync' ? ' class="sy"' : ''}>${flies}</g>` +
    `<g fill="none" stroke="${grass}" stroke-width="2.4" stroke-linecap="round">` +
    GRASS.map((d, i) => `<path class="g g${i}" d="${d}"/>`).join('') +
    '</g>' +
    `<g fill="${flower}" opacity=".75">` +
    FLOWERS.map(f => `<circle cx="${f.x}" cy="${f.y}" r="${f.r}"/>`).join('') +
    '</g>' +
    '</svg>'
  )
}
