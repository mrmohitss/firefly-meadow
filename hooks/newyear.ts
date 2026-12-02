// The New Year's Eve season: a city skyline under fireworks. As the context
// fills, more fireworks go up and the clock runs toward midnight; from 85%
// it is midnight, the finale bursts and the coming year lights up.
// Pure, like scene.ts, so the previews render from the same function.

import { STARS, clamp, mix, phaseOf, r1, rng } from './scene'

const W = 1600
const H = 1000

export const MAX_BURSTS = 26

export function burstsFor(fill: number): number {
  return Math.round(3 + (MAX_BURSTS - 3) * Math.pow(clamp(fill), 1.1))
}

// 10:00 pm at 0%, midnight at 85%.
export function clockFor(fill: number): string {
  const minutes = Math.round(Math.min(120, (120 * clamp(fill)) / 0.85))
  if (minutes >= 120) return 'midnight'
  const h = 10 + Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h}:${String(m).padStart(2, '0')} pm`
}

const COLORS = ['#ffd66b', '#ff6fb5', '#6fd8ff', '#ffffff', '#ff8a5c', '#b48cff'] as const

const BURSTS = (() => {
  const rand = rng(71)
  const out = Array.from({ length: MAX_BURSTS }, () => {
    const R = 70 + rand() * 80
    const rays = 12 + Math.floor(rand() * 6)
    const tilt = rand() * Math.PI
    let d = ''
    for (let i = 0; i < rays; i++) {
      const a = tilt + (i * Math.PI * 2) / rays
      const c = Math.cos(a)
      const s = Math.sin(a)
      d += `M${r1(c * R * 0.3)} ${r1(s * R * 0.3)}L${r1(c * R)} ${r1(s * R)}`
    }
    let inner = ''
    for (let i = 0; i < rays; i++) {
      const a = tilt + ((i + 0.5) * Math.PI * 2) / rays
      inner += `M${r1(Math.cos(a) * R * 0.2)} ${r1(Math.sin(a) * R * 0.2)}L${r1(Math.cos(a) * R * 0.55)} ${r1(Math.sin(a) * R * 0.55)}`
    }
    return {
      x: r1(90 + rand() * (W - 180)),
      y: r1(110 + rand() * 430),
      R: r1(R),
      d,
      inner,
      c: Math.floor(rand() * COLORS.length),
      c2: Math.floor(rand() * COLORS.length),
      n: Math.floor(rand() * 8),
    }
  })
  return out
})()

// The skyline: buildings along the foot, with lit windows.
const CITY = (() => {
  const rand = rng(83)
  let body = ''
  const lit: string[] = ['', '', '']
  let x = -20
  while (x < W + 20) {
    const w = 46 + rand() * 80
    // Lower in the middle, where the message box sits.
    const mid = 1 - Math.abs(x + w / 2 - W / 2) / (W / 2)
    const h = 110 + rand() * 230 - mid * 70
    const top = H - h
    body += `M${r1(x)} ${H}V${r1(top)}H${r1(x + w)}V${H}Z`
    if (rand() < 0.25) body += `M${r1(x + w / 2 - 1.5)} ${r1(top)}v-${r1(20 + rand() * 30)}h3V${r1(top)}Z`
    for (let wy = top + 16; wy < H - 14; wy += 24) {
      for (let wx = x + 10; wx < x + w - 14; wx += 17) {
        if (rand() < 0.3) lit[Math.floor(rand() * 3)] += `M${r1(wx)} ${r1(wy)}h7v10h-7Z`
      }
    }
    x += w + 2 + rand() * 8
  }
  return { body, lit }
})()

// The year being welcomed: from July on, next year; until then, this one,
// so New Year's Day still shows the year that just began.
export function celebratedYear(ms: number): number {
  const d = new Date(ms)
  return d.getMonth() >= 6 ? d.getFullYear() + 1 : d.getFullYear()
}

// Each digit as strokes in a 40 by 70 box, so no font is needed.
const DIGITS: Record<string, string> = {
  '0': 'M20 0C45 0 45 70 20 70C-5 70 -5 0 20 0Z',
  '1': 'M8 14L24 0V70',
  '2': 'M0 14Q0 0 20 0Q40 0 40 18Q40 30 0 70H40',
  '3': 'M2 8Q20 -6 36 8Q42 28 16 34Q42 36 40 56Q30 76 0 62',
  '4': 'M30 70V0L0 48H42',
  '5': 'M38 0H4L2 32Q22 24 36 36Q44 52 30 66Q14 74 0 64',
  '6': 'M36 4Q10 -4 4 30Q0 70 22 70Q40 70 40 50Q40 32 22 32Q6 32 2 46',
  '7': 'M0 0H40L14 70',
  '8': 'M20 34C-2 34 -2 0 20 0C42 0 42 34 20 34C-4 34 -4 70 20 70C44 70 44 34 20 34Z',
  '9': 'M38 24Q38 0 20 0Q2 0 2 20Q2 38 20 38Q36 38 38 24Q40 60 10 70',
}

// The year as stroked digits, each placed in its own 58-wide cell.
function yearMarks(year: number, stroke: string, width: number, opacity = 1): string {
  const digits = String(year)
    .split('')
    .map((c, i) => `<path transform="translate(${i * 58} 0)" d="${DIGITS[c] ?? ''}"/>`)
    .join('')
  return `<g fill="none" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}" stroke-linecap="round" stroke-linejoin="round">${digits}</g>`
}

const STYLE = `
.bk{transform-box:fill-box;transform-origin:center}
.n0{animation:bk 4.6s ease-out infinite}
.n1{animation:bk 5.4s ease-out -1.7s infinite}
.n2{animation:bk 6.2s ease-out -3.9s infinite}
.n3{animation:bk 4.9s ease-out -2.6s infinite}
.n4{animation:bk 5.8s ease-out -0.9s infinite}
.n5{animation:bk 6.8s ease-out -5.1s infinite}
.n6{animation:bk 5.1s ease-out -4.2s infinite}
.n7{animation:bk 6.5s ease-out -2.2s infinite}
@keyframes bk{0%{transform:scale(.15);opacity:0}6%{opacity:1}36%{transform:scale(1);opacity:.9}64%{transform:scale(1.06);opacity:0}100%{transform:scale(1.06);opacity:0}}
.sy .bk{animation:bk 4s ease-out infinite}
.sy .a .bk{animation-delay:-2s}
.t0{animation:tw 4s ease-in-out infinite}
.t1{animation:tw 6s ease-in-out -2s infinite}
.t2{animation:tw 5s ease-in-out -4s infinite}
@keyframes tw{50%{opacity:.35}}
.yr{animation:yr 5s ease-in-out infinite}
@keyframes yr{50%{opacity:.7}}
`

const glows = COLORS.map(
  (c, i) =>
    `<radialGradient id="g${i}"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
).join('')

export function buildNewYear(fillIn: number, year: number): string {
  const fill = clamp(fillIn)
  const sync = phaseOf(fill) === 'sync'
  const night = clamp(0.5 + fill * 0.5)

  const skyTop = mix('#1a2152', '#04061a', fill)
  const skyMid = mix('#2c2f6b', '#0b1033', fill)
  const skyLow = mix('#5a3f7d', '#1a1740', fill)
  const city = mix('#141631', '#07081a', fill)

  const n = burstsFor(fill)
  const bursts = BURSTS.slice(0, n)
    .map(
      (b, i) =>
        `<g transform="translate(${b.x} ${b.y})"${i % 2 ? ' class="a"' : ''}><g class="bk n${b.n}" opacity=".8">` +
        `<circle r="${r1(b.R * 0.9)}" fill="url(#g${b.c})"/>` +
        `<path d="${b.d}" stroke="${COLORS[b.c]}" stroke-width="3.4"/>` +
        `<path d="${b.inner}" stroke="${COLORS[b.c2]}" stroke-width="2.2" opacity=".85"/></g></g>`,
    )
    .join('')

  const yearSvg = sync
    ? `<g transform="translate(110 150)" class="yr">${yearMarks(year, '#ffd66b', 16, 0.25)}${yearMarks(year, '#fff2c4', 6)}</g>`
    : ''

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">` +
    `<style>${STYLE}</style>` +
    '<defs>' +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skyTop}"/><stop offset=".65" stop-color="${skyMid}"/><stop offset="1" stop-color="${skyLow}"/></linearGradient>` +
    '<linearGradient id="haze" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9ad5" stop-opacity="0"/><stop offset="1" stop-color="#ff9ad5" stop-opacity=".16"/></linearGradient>' +
    glows +
    '</defs>' +
    `<rect width="${W}" height="${H}" fill="url(#sky)"/>` +
    `<g fill="#fff8e7" opacity="${r1(night)}">` +
    STARS.map(s => `<circle class="t${s.tw}" cx="${s.x}" cy="${s.y}" r="${s.r}"/>`).join('') +
    '</g>' +
    `<g fill="none" stroke-linecap="round"${sync ? ' class="sy"' : ''}>${bursts}</g>` +
    yearSvg +
    // City glow on the low sky, then the skyline and its windows.
    `<rect y="${H * 0.55}" width="${W}" height="${H * 0.45}" fill="url(#haze)"/>` +
    `<path d="${CITY.body}" fill="${city}"/>` +
    `<path d="${CITY.lit[0]}" fill="#ffd98a" opacity=".85"/>` +
    `<path d="${CITY.lit[1]}" fill="#fff1c1" opacity=".7"/>` +
    `<path d="${CITY.lit[2]}" fill="#9fd3ff" opacity=".6"/>` +
    '</svg>'
  )
}
