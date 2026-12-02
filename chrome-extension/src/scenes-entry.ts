// Bundles the mod's own scene builders for the extension, so the browser
// draws exactly what the desktop app does.
import { buildChristmas, bulbsFor, flakesFor } from '../../hooks/christmas'
import { buildDiwali, diyasFor, lanternsFor } from '../../hooks/diwali'
import { buildNewYear, burstsFor, celebratedYear, clockFor } from '../../hooks/newyear'
import { buildScene, fliesFor, phaseOf } from '../../hooks/scene'

;(globalThis as Record<string, unknown>).FireflyScenes = {
  buildScene,
  buildChristmas,
  buildNewYear,
  buildDiwali,
  fliesFor,
  bulbsFor,
  flakesFor,
  burstsFor,
  clockFor,
  celebratedYear,
  diyasFor,
  lanternsFor,
  phaseOf,
}
