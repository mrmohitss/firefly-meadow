import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { buildChristmas, bulbsFor, flakesFor } from './christmas'
import { buildDiwali, diyasFor, lanternsFor } from './diwali'
import { burstsFor, buildNewYear, celebratedYear, clockFor } from './newyear'
import { CHAT, GLASS, PALETTES } from './palette'
import type { Season } from './palette'
import { buildScene, fliesFor, phaseOf } from './scene'
import type { Phase } from './scene'

const SCENE = 'firefly-meadow'

// Live context fill, 0 to 100 in steps of 2, so the scene redraws only when
// it would visibly change.
const fill = atom({ plugin: 'firefly-meadow', key: 'fill' } as const, 0)
// A fill to show in place of the live one (/meadow 90), or -1 for live.
const preview = atom({ plugin: 'firefly-meadow', key: 'preview' } as const, -1)
// Which scene: the firefly meadow, Christmas, New Year's Eve or Diwali.
const season = atom({ plugin: 'firefly-meadow', key: 'season' } as const, 'christmas')
// The season and phase whose look was last set, e.g. "christmas:night".
const shownLook = atom({ plugin: 'firefly-meadow', key: 'look' } as const, '')
const nudged = atom({ plugin: 'firefly-meadow', key: 'nudged' } as const, false)

const SOUND: Record<Season, ThemeSetArgs['sound']> = {
  meadow: {
    ambience: {
      layers: [
        // A soft evening breeze.
        { wave: 'pink', drone: true, gain: 0.05, filter: { type: 'lowpass', hz: 380, to: 620 } },
        // Distant crickets, now and then.
        {
          wave: 'sine',
          notes: ['E7', 'F#7'],
          scatter: 0.6,
          gain: 0.035,
          attack: 0.01,
          release: 0.18,
          tremolo: { hz: 28, depth: 0.85 },
          pan: 0.4,
        },
      ],
      reverb: 0.25,
    },
    cues: {
      done: { layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.14, gain: 0.18, release: 1.4 }], reverb: 0.3 },
    },
  },
  christmas: {
    ambience: {
      layers: [
        // A fire crackling in the cabin.
        { wave: 'crackle', drone: true, gain: 0.05, filter: { type: 'lowpass', hz: 2400 } },
        { wave: 'brown', drone: true, gain: 0.04, filter: { type: 'lowpass', hz: 300 } },
        // Sleigh bells, far off, now and then.
        { wave: 'bell', notes: ['A6', 'C#7', 'E7'], scatter: 0.15, gain: 0.025, release: 0.9, pan: -0.3 },
      ],
      reverb: 0.3,
    },
    cues: {
      done: { layers: [{ wave: 'bell', notes: ['G5', 'B5', 'D6'], step: 0.12, gain: 0.18, release: 1.6 }], reverb: 0.35 },
    },
  },
  newyear: {
    ambience: {
      layers: [
        // The city's low hum.
        { wave: 'brown', drone: true, gain: 0.04, filter: { type: 'lowpass', hz: 260 } },
        // Fireworks far across the river: a soft thump now and then.
        { wave: 'pink', scatter: 0.12, gain: 0.05, attack: 0.01, release: 0.9, filter: { type: 'lowpass', hz: 220 } },
        // And their crackle as they fade.
        { wave: 'crackle', scatter: 0.12, gain: 0.025, attack: 0.05, release: 1.2, filter: { type: 'highpass', hz: 1800 }, pan: 0.3 },
      ],
      reverb: 0.4,
    },
    cues: {
      // Glasses clinking.
      done: { layers: [{ wave: 'bell', notes: ['C6', 'E6', 'G6', 'C7'], step: 0.08, gain: 0.16, release: 1.4 }], reverb: 0.35 },
    },
  },
  diwali: {
    ambience: {
      layers: [
        // A warm, low drone, like a tanpura far off.
        { wave: 'triangle', notes: ['C3', 'G3', 'C4'], drone: true, gain: 0.03, filter: { type: 'lowpass', hz: 700 }, tremolo: { hz: 0.2, depth: 0.3 } },
        // Small bells now and then.
        { wave: 'bell', notes: ['E6', 'A6'], scatter: 0.06, gain: 0.02, release: 1.6, pan: -0.3 },
        // Crackers popping across town.
        { wave: 'crackle', scatter: 0.08, gain: 0.02, attack: 0.02, release: 0.8, filter: { type: 'highpass', hz: 1500 }, pan: 0.35 },
      ],
      reverb: 0.35,
    },
    cues: {
      // A small bell.
      done: { layers: [{ wave: 'bell', notes: ['C5', 'G5', 'C6'], step: 0.15, gain: 0.17, release: 1.8 }], reverb: 0.35 },
    },
  },
}

const bucket = (percent: number) => Math.max(0, Math.min(100, Math.round(percent / 2) * 2))

const LABEL: Record<Season, Record<Phase, string>> = {
  meadow: { dusk: 'dusk', twilight: 'twilight', night: 'night', sync: 'night · fireflies in sync' },
  christmas: {
    dusk: 'snowy dusk',
    twilight: 'first lights',
    night: 'silent night',
    sync: 'silent night · lights in sync',
  },
  newyear: {
    dusk: "new year's eve",
    twilight: 'counting down',
    night: 'almost midnight',
    sync: 'midnight · happy new year!',
  },
  diwali: {
    dusk: 'evening',
    twilight: 'lamps lighting',
    night: 'festival night',
    sync: 'every lamp aglow · happy diwali!',
  },
}

const MARK: Record<Season, string> = { meadow: '✦', christmas: '❄', newyear: '✺', diwali: '✷' }

function line(s: Season, percent: number): string {
  const lit = Math.min(10, Math.ceil(percent / 10))
  const f = percent / 100
  const when = s === 'newyear' && phaseOf(f) !== 'sync' ? ` · ${clockFor(f)}` : ''
  return `${MARK[s].repeat(lit)}${'·'.repeat(10 - lit)} ${percent}% ${LABEL[s][phaseOf(f)]}${when}`
}

function describe(s: Season, percent: number): string {
  const f = percent / 100
  if (s === 'christmas') return `${bulbsFor(f)} tree lights and ${flakesFor(f)} snowflakes, ${LABEL[s][phaseOf(f)]}`
  if (s === 'newyear') return `${burstsFor(f)} fireworks, ${clockFor(f)}`
  if (s === 'diwali') return `${diyasFor(f)} diyas lit and ${lanternsFor(f)} lanterns rising, ${LABEL[s][phaseOf(f)]}`
  return `${fliesFor(f)} fireflies, ${LABEL[s][phaseOf(f)]}`
}

const asSeason = (v: unknown): Season => (v === 'meadow' || v === 'newyear' || v === 'diwali' ? v : 'christmas')

async function shownFill($: EngineInterface): Promise<number> {
  const forced = await read($, preview)
  return forced >= 0 ? forced : await read($, fill)
}

// Sets the colors, scene and chat style, once per change of season or phase.
async function setLook($: EngineInterface, percent: number, force = false): Promise<void> {
  const s = asSeason(await read($, season))
  const phase = phaseOf(percent / 100)
  const key = `${s}:${phase}`
  if (!force && (await read($, shownLook)) === key) return
  await update($, shownLook, () => key)

  const look: ThemeSetArgs = {
    colors: PALETTES[s][phase].theme,
    backdrop: { scene: SCENE, glass: GLASS[s][phase] },
  }
  // Richest first; a build that refuses `style` or `sound` gets the rest.
  const tries: ThemeSetArgs[] = [
    { ...look, style: CHAT[s][phase], sound: SOUND[s] },
    { ...look, style: CHAT[s][phase] },
    look,
  ]
  for (const args of tries) {
    try {
      const set = await $.theme.set(args)
      if (!set.isDrawn) $.ui.log(`firefly-meadow: ${set.reason}`)
      return
    } catch (error) {
      $.ui.log(`firefly-meadow: ${String(error)}`)
    }
  }
}

async function showFill($: EngineInterface): Promise<void> {
  const percent = await shownFill($)
  const forced = (await read($, preview)) >= 0
  $.ui.status(`${line(asSeason(await read($, season)), percent)}${forced ? ' (preview)' : ''}`)
  await setLook($, percent)
}

// The season the person picked last, kept across sessions.
async function loadSeason($: EngineInterface): Promise<void> {
  const saved = asSeason((await $.store.get('season')) ?? 'christmas')
  await update($, season, () => saved)
}

const SEASON_WORDS: Record<string, Season> = {
  christmas: 'christmas',
  xmas: 'christmas',
  newyear: 'newyear',
  'new-year': 'newyear',
  nye: 'newyear',
  diwali: 'diwali',
  deepavali: 'diwali',
  fireflies: 'meadow',
  meadow: 'meadow',
}

const SEASON_NAME: Record<Season, string> = {
  meadow: 'Firefly meadow',
  christmas: 'Christmas evening',
  newyear: "New Year's Eve",
  diwali: 'Diwali',
}

const HELP =
  '/meadow christmas, newyear, diwali or fireflies switches the scene; /meadow 90 previews a fill; /meadow alone goes back to live.'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    for (const s of ['meadow', 'christmas'] as const) {
      const unpainted = PALETTES[s].dusk.problems.find(l => l.startsWith("Desktop won't paint"))
      if (unpainted !== undefined) $.ui.toast(unpainted)
    }

    await $.command.register({
      name: 'meadow',
      description: 'Switch scene (/meadow christmas, newyear, diwali, fireflies), preview a fill (/meadow 90), or go back to live',
      argumentHint: '[christmas|newyear|diwali|fireflies|0-100]',
    })

    await loadSeason($)
    const { context } = await $.session.usage()
    await update($, fill, () => bucket(context.percent ?? 0))
    await setLook($, await shownFill($), true)
    await showFill($)

    return next(e)
  })

  // /clear, /resume and /branch reset $.state: bring the season back.
  on('classic.SessionStart', { source: ['clear', 'resume', 'fork'] }, async ($, e, next) => {
    await loadSeason($)
    await setLook($, await shownFill($), true)
    await showFill($)
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    if (e.changed.includes('context') && e.context.percent !== undefined) {
      const percent = bucket(e.context.percent)
      if (percent !== (await read($, fill))) {
        await update($, fill, () => percent)
        await showFill($)
      }
      if (percent >= 85 && !(await read($, nudged))) {
        await update($, nudged, () => true)
        const s = asSeason(await read($, season))
        $.ui.toast(
          s === 'christmas'
            ? 'Every light on the tree is twinkling together: context is 85% full. A fresh chat might be cozy.'
            : s === 'newyear'
              ? "It's midnight: context is 85% full. A fresh chat for the new year?"
              : s === 'diwali'
                ? 'Every lamp is lit: context is 85% full. A fresh chat for a fresh start?'
                : 'The fireflies are blinking in sync: context is 85% full. A fresh chat might be cozy.',
        )
      }
      if (percent < 85 && (await read($, nudged))) {
        // Compacted or cleared: let the nudge come again next time.
        await update($, nudged, () => false)
      }
    }

    return next(e)
  })

  on('command.run', { command: 'meadow' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase().replace(/%$/, '')

    const picked = SEASON_WORDS[arg]
    if (picked !== undefined) {
      await update($, season, () => picked)
      await $.store.set('season', picked)
      await showFill($)
      const percent = await shownFill($)
      return { text: `${SEASON_NAME[picked]}: ${describe(picked, percent)}.` }
    }

    const s = asSeason(await read($, season))
    if (arg === '' || arg === 'live') {
      await update($, preview, () => -1)
      await showFill($)
      return { text: `Back to live: ${line(s, await read($, fill))}` }
    }
    const n = Number(arg)
    if (!Number.isFinite(n) || n < 0 || n > 100) {
      return { text: HELP }
    }
    const percent = bucket(n)
    await update($, preview, () => percent)
    await showFill($)
    return { text: `Previewing ${percent}%: ${describe(s, percent)}. /meadow returns to live.` }
  })

  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const percent = await shownFill($)
    const f = percent / 100

    const s = asSeason(await read($, season))
    if (s === 'newyear') {
      // The year to welcome comes from today's date, so it stays right each year.
      const year = celebratedYear(await $.clock.now())
      return (
        <Svg
          source={buildNewYear(f, year)}
          alt={`A city skyline at ${clockFor(f)} on New Year's Eve ${year - 1}, ${burstsFor(f)} fireworks bursting overhead`}
          isInteractive
        />
      )
    }
    if (s === 'diwali') {
      return (
        <Svg
          source={buildDiwali(f)}
          alt={`A Diwali night: ${diyasFor(f)} diyas lit along a rooftop courtyard, rangoli on the floor, ${lanternsFor(f)} lanterns rising`}
          isInteractive
        />
      )
    }
    if (s === 'christmas') {
      return (
        <Svg
          source={buildChristmas(f)}
          alt={`A snowy evening: a Christmas tree with ${bulbsFor(f)} lights lit beside a cabin, snow falling`}
          isInteractive
        />
      )
    }
    return (
      <Svg
        source={buildScene(f)}
        alt={`A dusky meadow with ${fliesFor(f)} fireflies drifting over the grass`}
        isInteractive
      />
    )
  })
}
