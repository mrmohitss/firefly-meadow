// The Diwali season: a moonless festival night over a rooftop courtyard.
// As the context fills, more diyas are lit along the ledge and more sky
// lanterns drift up; from 85% every flame flickers together.
// Pure, like scene.ts, so the previews render from the same function.

import { STARS, clamp, mix, phaseOf, r1, rng } from './scene'

const W = 1600
const H = 1000

export const MAX_DIYAS = 34
export const MAX_LANTERNS = 14

export function diyasFor(fill: number): number {
  return Math.round(6 + (MAX_DIYAS - 6) * Math.pow(clamp(fill), 1.1))
}

export function lanternsFor(fill: number): number {
  return Math.round(2 + (MAX_LANTERNS - 2) * Math.pow(clamp(fill), 1.1))
}

const LEDGE = 852

// Diyas along the back of the courtyard; they are lit in a scattered order.
const DIYAS = (() => {
  const step = (W - 80) / (MAX_DIYAS - 1)
  const list = Array.from({ length: MAX_DIYAS }, (_, i) => ({ x: r1(40 + i * step), k: i % 4 }))
  const rand = rng(97)
  const order = list.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1))
    ;[order[i], order[j]] = [order[j]!, order[i]!]
  }
  return { list, order }
})()

const BOWL = 'M-14 0Q-12 12 0 13Q12 12 14 0Q8 3 0 3Q-8 3 -14 0ZM13 1L21 -3L14 4Z'
const FLAME = 'M0 -27Q7 -13 4 -5Q0 1 -4 -5Q-7 -13 0 -27Z'

// Houses behind the courtyard, with arched windows and a few small domes.
const TOWN = (() => {
  const rand = rng(101)
  let body = ''
  const lit: string[] = ['', '']
  let x = -30
  const roofs: { x: number; top: number; w: number }[] = []
  while (x < W + 30) {
    const w = 120 + rand() * 120
    const top = 500 + rand() * 150
    body += `M${r1(x)} ${LEDGE}V${r1(top)}`
    // A parapet with notches.
    for (let px = x; px < x + w - 12; px += 24) body += `H${r1(px + 12)}v-8h12v8`
    body += `H${r1(x + w)}V${LEDGE}Z`
    if (rand() < 0.35) {
      const cx = x + w / 2
      body += `M${r1(cx - 26)} ${r1(top - 8)}V${r1(top - 30)}H${r1(cx - 20)}V${r1(top - 8)}Z`
      body += `M${r1(cx + 20)} ${r1(top - 8)}V${r1(top - 30)}H${r1(cx + 26)}V${r1(top - 8)}Z`
      body += `M${r1(cx - 30)} ${r1(top - 30)}Q${r1(cx)} ${r1(top - 78)} ${r1(cx + 30)} ${r1(top - 30)}Z`
    }
    for (let wy = top + 26; wy < LEDGE - 40; wy += 52) {
      for (let wx = x + 18; wx < x + w - 30; wx += 36) {
        if (rand() < 0.55) lit[rand() < 0.7 ? 0 : 1] += `M${r1(wx)} ${r1(wy + 8)}a7 7 0 0 1 14 0v16h-14Z`
      }
    }
    roofs.push({ x, top, w })
    x += w + 4 + rand() * 16
  }
  return { body, lit, roofs }
})()

// Strings of little lights draped between the rooftops.
const BULB_COLORS = ['#ffd36b', '#ff9f43', '#ff7ab8', '#fff1c9'] as const
const STRINGS = (() => {
  const out: { x: number; y: number; c: number; tw: number }[] = []
  const roofs = TOWN.roofs
  for (let i = 0; i + 1 < roofs.length; i += 1) {
    const a = roofs[i]!
    const b = roofs[i + 1]!
    const x1 = a.x + a.w * 0.3
    const x2 = b.x + b.w * 0.7
    const y1 = a.top + 6
    const y2 = b.top + 6
    const sag = 34 + ((i * 7) % 20)
    const n = Math.max(4, Math.round((x2 - x1) / 24))
    for (let k = 1; k < n; k++) {
      const t = k / n
      out.push({
        x: r1(x1 + (x2 - x1) * t),
        y: r1(y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag),
        c: out.length % 4,
        tw: out.length % 3,
      })
    }
  }
  return out
})()

// Marigold garland scalloped along the front of the ledge.
const GARLAND = (() => {
  let d = `M0 ${LEDGE + 4}`
  for (let x = 0; x < W; x += 80) d += `Q${x + 40} ${LEDGE + 34} ${x + 80} ${LEDGE + 4}`
  return d
})()

// Rangoli on the courtyard floor, seen at a slant.
function rangoli(cx: number, cy: number, s: number): string {
  let petals = ''
  for (let k = 0; k < 8; k++) {
    petals += `<path transform="rotate(${k * 45})" d="M0 -60Q22 -40 0 -18Q-22 -40 0 -60Z" fill="#e0449a"/>`
    petals += `<path transform="rotate(${k * 45 + 22.5})" d="M0 -38Q12 -26 0 -14Q-12 -26 0 -38Z" fill="#ff9f43"/>`
  }
  let dots = ''
  for (let k = 0; k < 16; k++) {
    const a = (k * Math.PI) / 8
    dots += `<circle cx="${r1(Math.cos(a) * 74)}" cy="${r1(Math.sin(a) * 74)}" r="5"/>`
  }
  return (
    `<g transform="translate(${cx} ${cy}) scale(${s} ${r1(s * 0.32 * 100) / 100})" opacity=".9">` +
    `<circle r="84" fill="none" stroke="#ffd36b" stroke-width="4"/>` +
    `<g fill="#3fc1b0">${dots}</g>${petals}<circle r="12" fill="#ffd36b"/><circle r="5" fill="#e0449a"/></g>`
  )
}

const LANTERNS = (() => {
  const rand = rng(109)
  return Array.from({ length: MAX_LANTERNS }, () => ({
    x: r1(140 + rand() * (W - 280)),
    y: r1(170 + rand() * 340),
    s: r1(0.8 + rand() * 0.5),
    a: Math.floor(rand() * 6),
  }))
})()

const STYLE = `
.fm{transform-box:fill-box;transform-origin:50% 100%}
.k0{animation:fk 2.4s ease-in-out infinite}
.k1{animation:fk 3.1s ease-in-out -1.2s infinite}
.k2{animation:fk 2.8s ease-in-out -0.5s infinite}
.k3{animation:fk 3.5s ease-in-out -2.1s infinite}
@keyframes fk{0%,100%{transform:scale(1,1)}35%{transform:scale(.9,1.08)}70%{transform:scale(1.05,.95)}}
.gl{animation:gl 3.6s ease-in-out infinite}
@keyframes gl{50%{opacity:.75}}
.sy .fm{animation:fk 3s ease-in-out infinite}
.sy .gl{animation:gl 3s ease-in-out infinite}
.w0{animation:tw 4.5s ease-in-out infinite}
.w1{animation:tw 5.5s ease-in-out -2s infinite}
.w2{animation:tw 6.5s ease-in-out -4s infinite}
@keyframes tw{50%{opacity:.45}}
.t0{animation:tw 4s ease-in-out infinite}
.t1{animation:tw 6s ease-in-out -2s infinite}
.t2{animation:tw 5s ease-in-out -4s infinite}
.a0{animation:up 70s linear infinite}
.a1{animation:up 84s linear -30s infinite}
.a2{animation:up 62s linear -12s infinite}
.a3{animation:up 92s linear -55s infinite}
.a4{animation:up 76s linear -40s infinite}
.a5{animation:up 66s linear -22s infinite}
@keyframes up{0%{transform:translate(0,340px);opacity:0}10%{opacity:1}85%{opacity:.9}100%{transform:translate(40px,-640px);opacity:0}}
`

export function buildDiwali(fillIn: number): string {
  const fill = clamp(fillIn)
  const sync = phaseOf(fill) === 'sync'
  const night = clamp((fill - 0.2) / 0.6)
  const dusk = clamp(1 - fill / 0.4)

  const skyTop = mix('#3a1f4f', '#0a0618', fill)
  const skyMid = mix('#7a3a62', '#1c0f2c', fill)
  const skyLow = mix('#e0875a', '#3a1a2a', fill)
  const town = mix('#2a1830', '#110a16', fill)
  const floor = mix('#4a2a2a', '#1e1216', fill)
  const ledge = mix('#5e3a30', '#2a1a1c', fill)

  const lit = new Set(DIYAS.order.slice(0, diyasFor(fill)))
  const diyas = DIYAS.list
    .map((d, i) =>
      lit.has(i)
        ? `<g transform="translate(${d.x} ${LEDGE - 8}) scale(1.5)"><circle class="gl" cy="-10" r="40" fill="url(#dg)"/>` +
          `<path class="fm k${d.k}" d="${FLAME}" fill="url(#fl)"/><path d="${BOWL}" fill="#b8643a"/></g>`
        : `<g transform="translate(${d.x} ${LEDGE - 8}) scale(1.5)"><path d="${BOWL}" fill="#6b3a2a"/></g>`,
    )
    .join('')

  const lanterns = LANTERNS.slice(0, lanternsFor(fill))
    .map(
      l =>
        `<g transform="translate(${l.x} ${l.y}) scale(${l.s})"><g class="a${l.a}">` +
        `<circle r="46" fill="url(#lg)"/><path d="M-12 -18H12L16 14H-16Z" fill="url(#lb)"/></g></g>`,
    )
    .join('')

  const strings = STRINGS.map(b => `<circle class="w${b.tw}" cx="${b.x}" cy="${b.y}" r="3.6" fill="${BULB_COLORS[b.c]}"/>`).join('')

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${STYLE}</style>` +
    '<defs>' +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".6" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient>` +
    '<radialGradient id="dg"><stop offset="0" stop-color="#ffb347" stop-opacity=".6"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".6" stop-color="#ffc145"/><stop offset="1" stop-color="#ff7a2e"/></linearGradient>' +
    '<radialGradient id="lg"><stop offset="0" stop-color="#ffb347" stop-opacity=".45"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="lb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#ff7a3d"/></linearGradient>' +
    '<radialGradient id="hz"><stop offset="0" stop-color="#ff9f43" stop-opacity=".35"/><stop offset="1" stop-color="#ff9f43" stop-opacity="0"/></radialGradient>' +
    '</defs>' +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<g fill="#fff8e7" opacity="${r1(night * 0.9)}">` +
    STARS.map(s => `<circle class="t${s.tw}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join('') +
    '</g>' +
    (dusk > 0 ? `<ellipse cx="800" cy="720" rx="800" ry="260" fill="url(#hz)" opacity="${r1(dusk)}"/>` : '') +
    lanterns +
    `<path d="${TOWN.body}" fill="${town}"/>` +
    `<path d="${TOWN.lit[0]}" fill="#ffb54d" opacity=".85"/>` +
    `<path d="${TOWN.lit[1]}" fill="#ff7ab8" opacity=".6"/>` +
    strings +
    // The courtyard: its floor, the rangoli, the ledge and the lamps on it.
    `<rect y="${LEDGE}" width="${W}" height="${H - LEDGE}" fill="${floor}"/>` +
    rangoli(220, 936, 1.45) +
    rangoli(1380, 936, 1.45) +
    `<rect y="${LEDGE - 6}" width="${W}" height="12" fill="${ledge}"/>` +
    `<path d="${GARLAND}" fill="none" stroke="#ff8c1a" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 8"/>` +
    `<path d="${GARLAND}" fill="none" stroke="#ffd23f" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 8" stroke-dashoffset="4.5" transform="translate(0 3)"/>` +
    `<g${sync ? ' class="sy"' : ''}>${diyas}</g>` +
    '</svg>'
  )
}
