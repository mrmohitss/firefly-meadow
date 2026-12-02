import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

type TestOn = Parameters<TestBody>[1]
type TestEngine = Parameters<TestBody>[0]

const BACKDROP = {
  plugin: 'firefly-meadow',
  component: 'Backdrop',
  requestId: 'backdrop',
  surface: 'desktop',
  props: { scene: 'firefly-meadow', plugin: 'firefly-meadow', glass: { blur: 14, opacity: 0.6 } },
} as const

const fireflies = (svg: string) => (svg.match(/class="fl /g) ?? []).length

// Stands in for the engine; collects every theme the mod sets.
function engine(
  on: TestOn,
  percent: number,
  themes: unknown[] = [],
  season = 'meadow',
  statuses: string[] = [],
  now = () => new Date(2026, 11, 31, 23, 0).getTime(),
) {
  on('clock.now', () => ({ value: now() }))
  on('store.get', () => ({ value: season }))
  on('store.set', () => ({ value: undefined }))
  on('command.register', () => ({ value: { command: 'meadow' } }))
  on('session.usage', () => ({
    value: { startedAt: 0, context: { window: 200000, tokens: percent * 2000, percent }, rateLimits: [] },
  }))
  on('theme.set', (_, e) => {
    themes.push(e)
    return { value: { isDrawn: true, requestId: 'backdrop' } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('session.measure', (_, e) => ({ changed: e.changed }))
  on('ui.status', (_, e) => {
    statuses.push(String(e.text))
    return { value: undefined }
  })
  on('ui.toast', () => ({ value: undefined }))
}

const meadow = ($: TestEngine, args: string) =>
  $.command.run({ command: 'meadow', args } as Parameters<TestEngine['command']['run']>[0])

test('more fireflies come out as the context fills', async ($, on) => {
  engine(on, 10)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount(BACKDROP)
  const before = fireflies(String((await ui.find({ type: 'Svg' }))?.props.source))

  await $.session.measure({
    context: { window: 200000, tokens: 180000, percent: 90 },
    rateLimits: [],
    changed: ['context'],
  })
  const after = fireflies(String((await ui.find({ type: 'Svg' }))?.props.source))

  expect(before).toBeLessThan(30)
  expect(after).toBeGreaterThan(120)
  await ui.unmount()
})

test('/meadow previews a full window: 140 fireflies blinking in sync', async ($, on) => {
  engine(on, 0)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await meadow($, '100')

  const ui = await $.ui.mount(BACKDROP)
  const svg = String((await ui.find({ type: 'Svg' }))?.props.source)
  expect(fireflies(svg)).toBe(140)
  expect(svg).toContain('class="sy"')
  await ui.unmount()
})

test('the chat rows are styled to the sky, and darken with it', async ($, on) => {
  const themes: unknown[] = []
  engine(on, 10, themes)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await meadow($, '90')

  const [dusk, night] = themes as { style?: { AssistantMessage: { backgroundColor: string } } }[]
  expect(dusk?.style?.AssistantMessage.backgroundColor).toBe('#2a2238f0')
  expect(night?.style?.AssistantMessage.backgroundColor).toBe('#1b2136f0')
})

const litBulbs = (svg: string) => (svg.match(/class="bu /g) ?? []).length

test('christmas: more tree lights come on as the context fills', async ($, on) => {
  engine(on, 10, [], 'christmas')
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount(BACKDROP)
  const before = String((await ui.find({ type: 'Svg' }))?.props.source)
  await meadow($, '96')
  const after = String((await ui.find({ type: 'Svg' }))?.props.source)

  expect(fireflies(before)).toBe(0)
  expect(litBulbs(before)).toBeLessThan(15)
  expect(litBulbs(after)).toBeGreaterThan(50)
  expect(after).toContain('class="sy"')
  await ui.unmount()
})

test('/meadow christmas switches the scene, colors and chat style', async ($, on) => {
  const themes: unknown[] = []
  engine(on, 10, themes)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await meadow($, 'christmas')

  const last = themes.at(-1) as { style?: { UserMessage: { backgroundColor: string } } }
  expect(last.style?.UserMessage.backgroundColor).toBe('#5a1d22f2')

  const ui = await $.ui.mount(BACKDROP)
  const svg = String((await ui.find({ type: 'Svg' }))?.props.source)
  expect(litBulbs(svg)).toBeGreaterThan(0)
  await ui.unmount()
})

const fireworks = (svg: string) => (svg.match(/class="bk /g) ?? []).length

test("new year's eve: more fireworks, and the clock runs to midnight", async ($, on) => {
  const statuses: string[] = []
  engine(on, 10, [], 'newyear', statuses)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount(BACKDROP)
  const before = String((await ui.find({ type: 'Svg' }))?.props.source)
  await meadow($, '94')
  const after = String((await ui.find({ type: 'Svg' }))?.props.source)

  expect(fireworks(before)).toBeLessThan(6)
  expect(fireworks(after)).toBeGreaterThan(20)
  expect(after).toContain('class="sy"')
  expect(statuses.some(t => t.includes('pm'))).toBe(true)
  expect(statuses.at(-1)).toContain('happy new year')
  await ui.unmount()
})

test('/meadow newyear switches the colors and chat style', async ($, on) => {
  const themes: unknown[] = []
  engine(on, 10, themes)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await meadow($, 'newyear')

  const last = themes.at(-1) as { style?: { UserMessage: { backgroundColor: string } } }
  expect(last.style?.UserMessage.backgroundColor).toBe('#3b1f52f2')
})

test('the finale shows the year being welcomed, from the date', async ($, on) => {
  let now = new Date(2027, 11, 31, 23, 30).getTime()
  engine(on, 0, [], 'newyear', [], () => now)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await meadow($, '94')

  const ui = await $.ui.mount(BACKDROP)
  const eve = String((await ui.find({ type: 'Svg' }))?.props.source)
  // 2028: the "8" is drawn in the fourth cell.
  expect(eve).toContain('translate(174 0)" d="M20 34C')
  expect(String((await ui.find({ type: 'Svg' }))?.props.alt)).toContain("New Year's Eve 2027")
  await ui.unmount()

  // On New Year's Day it still shows the year that just began.
  now = new Date(2028, 0, 1, 0, 30).getTime()
  const day = await $.ui.mount(BACKDROP)
  expect(String((await day.find({ type: 'Svg' }))?.props.source)).toContain('translate(174 0)" d="M20 34C')
  await day.unmount()
})

const litDiyas = (svg: string) => (svg.match(/class="fm /g) ?? []).length

test('diwali: more diyas are lit as the context fills, and the look follows', async ($, on) => {
  const themes: unknown[] = []
  const statuses: string[] = []
  engine(on, 10, themes, 'meadow', statuses)
  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await meadow($, 'diwali')

  const ui = await $.ui.mount(BACKDROP)
  const before = String((await ui.find({ type: 'Svg' }))?.props.source)
  await meadow($, '94')
  const after = String((await ui.find({ type: 'Svg' }))?.props.source)

  expect(litDiyas(before)).toBeLessThan(12)
  expect(litDiyas(after)).toBeGreaterThan(28)
  expect(after).toContain('class="sy"')
  expect(statuses.at(-1)).toContain('happy diwali')
  const last = themes.at(-1) as { style?: { UserMessage: { backgroundColor: string } } }
  expect(last.style?.UserMessage.backgroundColor).toBe('#5a2318f2')
  await ui.unmount()
})
