// The Christmas season: a snowy evening, a tree whose lights come on as the
// context fills, a warm cabin window, and snow that falls heavier.
// Pure, like scene.ts, so the previews render from the same function.

import { STARS, clamp, hill, mix, phaseOf, r1, rng } from './scene'

const W = 1600
const H = 1000

export const MAX_BULBS = 60

export function bulbsFor(fill: number): number {
  return Math.round(6 + (MAX_BULBS - 6) * Math.pow(clamp(fill), 1.1))
}

export function flakesFor(fill: number): number {
  return Math.round(24 + 116 * Math.pow(clamp(fill), 1.1))
}

// The big tree, kept to the left so the words in the middle stay clear.
const TX = 250
const TOP = 470
const BASE = 862
const halfWidth = (y: number) => ((y - TOP) * 150) / (BASE - TOP)

const TREE =
  `M${TX} ${TOP}L${TX + 92} 600L${TX - 92} 600Z` +
  `M${TX} 540L${TX + 122} 720L${TX - 122} 720Z` +
  `M${TX} 640L${TX + 150} ${BASE}L${TX - 150} ${BASE}Z`

const STAR = (() => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rad = i % 2 === 0 ? 24 : 10
    pts.push(`${r1(TX + Math.cos(a) * rad)} ${r1(TOP - 6 + Math.sin(a) * rad)}`)
  }
  return `M${pts.join('L')}Z`
})()

const COLORS = ['r', 'g', 'b', 'y'] as const

// Garland rows across the tree. Lights come on in a scattered order.
const BULBS = (() => {
  const out: { x: number; y: number; c: (typeof COLORS)[number]; tw: number }[] = []
  for (const y of [565, 605, 645, 690, 735, 780, 822, 852]) {
    const w = halfWidth(y) - 14
    const n = Math.max(2, Math.round((w * 2) / 30))
    for (let i = 0; i <= n; i++) {
      const t = i / n
      out.push({ x: r1(TX - w + t * w * 2), y: r1(y + Math.sin(t * Math.PI) * 9), c: COLORS[out.length % 4]!, tw: out.length % 6 })
    }
  }
  const rand = rng(41)
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out.slice(0, MAX_BULBS)
})()

function pine(x: number, base: number, h: number): string {
  const w = h * 0.34
  return (
    `M${r1(x)} ${r1(base - h)}L${r1(x + w * 0.7)} ${r1(base - h * 0.45)}L${r1(x - w * 0.7)} ${r1(base - h * 0.45)}Z` +
    `M${r1(x)} ${r1(base - h * 0.7)}L${r1(x + w)} ${r1(base)}L${r1(x - w)} ${r1(base)}Z`
  )
}

const FAR_PINES = (() => {
  const rand = rng(53)
  let d = ''
  for (let i = 0; i < 22; i++) {
    const x = 420 + rand() * 1150
    const base = H * 0.72 - Math.sin(x / 210) * 30 - Math.sin(x / 70) * 10 + 8
    d += pine(x, base, 40 + rand() * 46)
  }
  return d
})()

const HILL_FAR = hill(H * 0.72, 30, 210, 10, 70, 0)
const HILL_NEAR = hill(H * 0.84, 22, 150, 8, 55, 400)
const DRIFT = hill(H * 0.95, 10, 120, 5, 40, 900)

// A small cabin seated on the near hill, at the right.
const CX = 1360
const CY = r1(H * 0.84 - Math.sin((CX + 400) / 150) * 22 - Math.sin((CX + 400) / 55) * 8 + 10)
const CABIN = `M${CX - 52} ${CY}V${CY - 62}H${CX + 52}V${CY}Z`
const ROOF = `M${CX - 66} ${CY - 60}L${CX} ${CY - 108}L${CX + 66} ${CY - 60}Z`
const ROOF_SNOW = `M${CX - 70} ${CY - 58}L${CX} ${CY - 112}L${CX + 70} ${CY - 58}L${CX + 62} ${CY - 54}L${CX} ${CY - 100}L${CX - 62} ${CY - 54}Z`

// Three layers of snow, small and slow to large and quick. Each falls as one
// sheet with a copy above it, so the snowfall never ends; still, each flake
// rests at its own place.
const LAYERS = [
  { share: 0.5, r: [1.2, 2.2], op: 0.55, cls: 'f0' },
  { share: 0.3, r: [2.2, 3.4], op: 0.75, cls: 'f1' },
  { share: 0.2, r: [3.4, 5], op: 0.9, cls: 'f2' },
] as const

const FLAKES = LAYERS.map((layer, li) => {
  const rand = rng(61 + li)
  return Array.from({ length: Math.ceil(140 * layer.share) }, () => ({
    x: r1(rand() * W),
    y: r1(rand() * H),
    r: r1(layer.r[0] + rand() * (layer.r[1] - layer.r[0])),
    sx: Math.floor(rand() * 3),
  }))
})

const STYLE = `
.f0{animation:fall 46s linear infinite}
.f1{animation:fall 32s linear infinite}
.f2{animation:fall 22s linear infinite}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(${H}px)}}
.x0{animation:sx 7s ease-in-out infinite alternate}
.x1{animation:sx 9s ease-in-out -4s infinite alternate}
.x2{animation:sx 11s ease-in-out -7s infinite alternate}
@keyframes sx{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
.b0{animation:tk 3.2s ease-in-out infinite}
.b1{animation:tk 4.1s ease-in-out -1.4s infinite}
.b2{animation:tk 5s ease-in-out -2.7s infinite}
.b3{animation:tk 3.7s ease-in-out -0.8s infinite}
.b4{animation:tk 4.6s ease-in-out -3.3s infinite}
.b5{animation:tk 5.6s ease-in-out -2s infinite}
@keyframes tk{0%,100%{opacity:1}50%{opacity:.5}}
.sy .bu{animation:sy 3.4s ease-in-out infinite}
@keyframes sy{0%,100%{opacity:.45}50%{opacity:1}}
.st{animation:st 6s ease-in-out infinite}
@keyframes st{50%{opacity:.75}}
.t0{animation:tw 4s ease-in-out infinite}
.t1{animation:tw 6s ease-in-out -2s infinite}
.t2{animation:tw 5s ease-in-out -4s infinite}
@keyframes tw{50%{opacity:.35}}
.sm{animation:sm 14s ease-in-out infinite}
@keyframes sm{0%{opacity:0;transform:translate(0,0)}30%{opacity:.35}100%{opacity:0;transform:translate(36px,-120px)}}
`

const BULB_HUE = {
  r: ['#ffd1c8', '#ff4b3e'],
  g: ['#d8ffd0', '#3fcf6a'],
  b: ['#d4e6ff', '#4d8dff'],
  y: ['#fff4c8', '#ffc23d'],
} as const

const bulbGradients = COLORS.map(
  c =>
    `<radialGradient id="l${c}"><stop offset="0" stop-color="${BULB_HUE[c][0]}"/><stop offset=".22" stop-color="${BULB_HUE[c][1]}"/><stop offset=".5" stop-color="${BULB_HUE[c][1]}" stop-opacity=".3"/><stop offset="1" stop-color="${BULB_HUE[c][1]}" stop-opacity="0"/></radialGradient>`,
).join('')

export function buildChristmas(fillIn: number): string {
  const fill = clamp(fillIn)
  const sync = phaseOf(fill) === 'sync'
  const night = clamp((fill - 0.3) / 0.7)
  const moon = clamp((fill - 0.6) / 0.25)
  const glow = clamp(1 - fill / 0.45)

  const skyTop = mix('#2c3561', '#060a1c', fill)
  const skyMid = mix('#6b5b8a', '#121c3a', fill)
  const skyLow = mix('#e0a3a0', '#1c2b4c', fill)
  const hillFar = mix('#b8c3dc', '#2b3756', fill)
  const hillNear = mix('#dbe3f1', '#45537a', fill)
  const drift = mix('#eef3fa', '#5c6b93', fill)
  const pineFar = mix('#3f5a5a', '#0f1b22', fill)
  const treeGreen = mix('#24503a', '#123020', fill)
  const trunk = mix('#4a3224', '#24180f', fill)
  const cabin = mix('#6a4532', '#2a1c15', fill)
  const roof = mix('#3a2a24', '#1a130f', fill)
  const roofSnow = mix('#f4f7fc', '#7d8aad', fill)

  const lit = bulbsFor(fill)
  const bulbs = BULBS.map((b, i) =>
    i < lit
      ? `<circle class="bu b${b.tw}" cx="${b.x}" cy="${b.y}" r="15" fill="url(#l${b.c})"/>`
      : `<circle cx="${b.x}" cy="${b.y}" r="3.2" fill="#22352c"/>`,
  ).join('')

  const total = flakesFor(fill)
  const snow = LAYERS.map((layer, li) => {
    const flakes = FLAKES[li]!.slice(0, Math.round(total * layer.share))
      .map(f => `<circle class="x${f.sx}" cx="${f.x}" cy="${f.y}" r="${f.r}"/>`)
      .join('')
    return (
      `<g class="${layer.cls}" fill="#ffffff" opacity="${layer.op}">` +
      `<g id="s${li}">${flakes}</g><use href="#s${li}" y="-${H}"/></g>`
    )
  })

  const stars =
    night > 0
      ? `<g fill="#fff8e7" opacity="${r1(night)}">` +
        STARS.map(s => `<circle class="t${s.tw}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join('') +
        '</g>'
      : ''

  const moonY = r1(330 - moon * 160)
  const moonSvg =
    moon > 0
      ? `<g opacity="${r1(moon)}"><circle cx="1150" cy="${moonY}" r="150" fill="url(#mg)"/>` +
        `<circle cx="1150" cy="${moonY}" r="40" fill="#f6f4ea"/></g>`
      : ''

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${STYLE}</style>` +
    '<defs>' +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".6" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient>` +
    '<radialGradient id="mg"><stop offset="0" stop-color="#eef2ff" stop-opacity=".5"/><stop offset="1" stop-color="#eef2ff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="sg"><stop offset="0" stop-color="#ffc7b0" stop-opacity=".7"/><stop offset="1" stop-color="#ffc7b0" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="wg"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="ls"><stop offset="0" stop-color="#fff6c8"/><stop offset=".3" stop-color="#ffd25e" stop-opacity=".6"/><stop offset="1" stop-color="#ffd25e" stop-opacity="0"/></radialGradient>' +
    bulbGradients +
    '</defs>' +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    (glow > 0 ? `<ellipse cx="800" cy="${H * 0.72}" rx="760" ry="240" fill="url(#sg)" opacity="${r1(glow)}"/>` : '') +
    stars +
    moonSvg +
    `<path d="${HILL_FAR}" fill="${hillFar}"/>` +
    `<path d="${FAR_PINES}" fill="${pineFar}"/>` +
    snow[0] +
    `<path d="${HILL_NEAR}" fill="${hillNear}"/>` +
    // The cabin, its window lit, smoke curling from the chimney.
    `<rect x="${CX + 22}" y="${CY - 112}" width="14" height="34" fill="${roof}"/>` +
    `<circle class="sm" cx="${CX + 29}" cy="${CY - 120}" r="12" fill="#c9d2e6"/>` +
    `<path d="${CABIN}" fill="${cabin}"/><path d="${ROOF}" fill="${roof}"/><path d="${ROOF_SNOW}" fill="${roofSnow}"/>` +
    `<circle cx="${CX}" cy="${CY - 34}" r="70" fill="url(#wg)"/>` +
    `<rect x="${CX - 14}" y="${CY - 46}" width="28" height="22" rx="2" fill="#ffd48a"/>` +
    // The tree, its star and its lights.
    `<rect x="${TX - 14}" y="${BASE - 4}" width="28" height="40" fill="${trunk}"/>` +
    `<path d="${TREE}" fill="${treeGreen}"/>` +
    `<g${sync ? ' class="sy"' : ''}>${bulbs}</g>` +
    `<circle class="st" cx="${TX}" cy="${TOP - 6}" r="${r1(48 + fill * 30)}" fill="url(#ls)"/>` +
    `<path d="${STAR}" fill="#ffd86b"/>` +
    snow[1] +
    `<path d="${DRIFT}" fill="${drift}"/>` +
    snow[2] +
    '</svg>'
  )
}
