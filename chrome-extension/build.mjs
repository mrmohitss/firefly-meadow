// Builds scenes.js and scenes.css from the mod's scene code in ../hooks.
// Run from the repository root:  node chrome-extension/build.mjs
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, 'scenes.js')

execFileSync(
  'npx',
  ['--yes', 'esbuild@0.24.2', join(here, 'src/scenes-entry.ts'), '--bundle', '--format=iife', '--target=chrome110', `--outfile=${out}`],
  { stdio: 'inherit' },
)

// Run the bundle to read each scene's animation rules.
const sandbox = {}
sandbox.globalThis = sandbox
vm.runInNewContext(readFileSync(out, 'utf8'), sandbox)
const S = sandbox.FireflyScenes

// A page's own policy can refuse a <style> inside the scene, so the
// extension ships the rules as its own stylesheet, scoped to each season.
function scope(css, season) {
  const names = [...css.matchAll(/@keyframes ([\w-]+)/g)].map(m => m[1])
  let text = css
  for (const n of names) {
    text = text.replaceAll(`@keyframes ${n}{`, `@keyframes ffm-${season}-${n}{`)
    text = text.replace(new RegExp(`animation:${n}(?=[ ;}])`, 'g'), `animation:ffm-${season}-${n}`)
  }
  return text
    .split('\n')
    .map(line => (line.startsWith('.') ? `.ffm-s-${season} ${line}` : line))
    .join('\n')
}

const styleOf = svg => svg.match(/<style>([\s\S]*?)<\/style>/)[1]
const year = S.celebratedYear(Date.now())
const css = [
  '/* Built by build.mjs from the mod\'s scenes. Do not edit by hand. */',
  scope(styleOf(S.buildScene(0.95)), 'meadow'),
  scope(styleOf(S.buildChristmas(0.95)), 'christmas'),
  scope(styleOf(S.buildNewYear(0.95, year)), 'newyear'),
  scope(styleOf(S.buildDiwali(0.95)), 'diwali'),
  '@media (prefers-reduced-motion: reduce) { #ffm-backdrop * { animation: none !important; } }',
].join('\n')
writeFileSync(join(here, 'scenes.css'), css + '\n')
console.log(`Built ${out} and scenes.css`)
