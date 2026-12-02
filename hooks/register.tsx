import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import { buildChristmas, bulbsFor, flakesFor } from './christmas'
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
// Which scene: the firefly meadow, or the Christmas evening.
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
}

const MARK: Record<Season, string> = { meadow: '✦', christmas: '❄' }

function line(s: Season, percent: number): string {
  const lit = Math.min(10, Math.ceil(percent / 10))
  return `${MARK[s].repeat(lit)}${'·'.repeat(10 - lit)} ${percent}% ${LABEL[s][phaseOf(percent / 100)]}`
}

function describe(s: Season, percent: number): string {
  const f = percent / 100
  return s === 'christmas'
    ? `${bulbsFor(f)} tree lights and ${flakesFor(f)} snowflakes, ${LABEL[s][phaseOf(f)]}`
    : `${fliesFor(f)} fireflies, ${LABEL[s][phaseOf(f)]}`
}

const asSeason = (v: unknown): Season => (v === 'meadow' ? 'meadow' : 'christmas')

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

const HELP =
  '/meadow christmas or /meadow fireflies switches the scene; /meadow 90 previews a fill; /meadow alone goes back to live.'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    for (const s of ['meadow', 'christmas'] as const) {
      const unpainted = PALETTES[s].dusk.problems.find(l => l.startsWith("Desktop won't paint"))
      if (unpainted !== undefined) $.ui.toast(unpainted)
    }

    await $.command.register({
      name: 'meadow',
      description: 'Switch scene (/meadow christmas, /meadow fireflies), preview a fill (/meadow 90), or go back to live',
      argumentHint: '[christmas|fireflies|0-100]',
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

    if (arg === 'christmas' || arg === 'xmas' || arg === 'fireflies' || arg === 'meadow') {
      const s: Season = arg === 'christmas' || arg === 'xmas' ? 'christmas' : 'meadow'
      await update($, season, () => s)
      await $.store.set('season', s)
      await showFill($)
      const percent = await shownFill($)
      return { text: `${s === 'christmas' ? 'Christmas evening' : 'Firefly meadow'}: ${describe(s, percent)}.` }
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

    if (asSeason(await read($, season)) === 'christmas') {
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
