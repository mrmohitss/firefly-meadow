declare module 'claude-code' {
  interface PluginState {
    'firefly-meadow': {
      /** Context fill, 0 to 100, in steps of 2: what the scene draws from. */
      fill: number
      /** A fill shown in place of the live one (/meadow 90), or -1 for live. */
      preview: number
      /** Which scene shows; saved to $.store too, so it outlasts the session. */
      season: string
      /** The season and phase whose look was last set, e.g. "christmas:night". */
      look: string
      /** Whether the 85% nudge was shown this session. */
      nudged: boolean
    }
  }
}

export type MeadowSeason = 'meadow' | 'christmas'
