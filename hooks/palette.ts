// The app's colors and the conversation's style, for each season and phase.
import type { ThemeBackdropGlass, ThemeColor, ThemeColors, ThemeStyle } from 'claude-code'

import { makeColors } from './make-colors.js'
import type { Phase } from './scene'

export type Season = 'meadow' | 'christmas' | 'newyear' | 'diwali'

type Look = { theme: ThemeColors; problems: string[] }
type Text3 = { primary: string; secondary: string; muted: string }
type Roles = { accent: string; danger: string; success: string; warning: string; pro: string }

function palette(label: string, roles: Roles, text: Text3, s: [string, string, string, string]): Look {
  return makeColors({
    label,
    only: 'dark',
    roles,
    dark: {
      gray: {
        anchors: {
          'surface-0': s[0],
          'surface-1': s[1],
          'surface-2': s[2],
          'surface-3': s[3],
          'text-primary': text.primary,
          'text-secondary': text.secondary,
          'text-muted': text.muted,
        },
      },
    },
  })
}

// Meadow: firefly amber leads; sage for success, lavender for "pro", ember for warning.
const MEADOW_ROLES = { accent: '#f5c46b', danger: '#e2725f', success: '#9cc58a', warning: '#e8894a', pro: '#b49be0' }
const MEADOW_TEXT = { primary: '#f4ecdb', secondary: '#d8cfd8', muted: '#b2a9bd' }
const M_DUSK = palette('Firefly Meadow · dusk', MEADOW_ROLES, MEADOW_TEXT, ['#1c1626', '#231c2f', '#2a2237', '#30283e'])
const M_TWILIGHT = palette('Firefly Meadow · twilight', MEADOW_ROLES, MEADOW_TEXT, ['#161727', '#1c1e31', '#23263a', '#292c41'])
const M_NIGHT = palette('Firefly Meadow · night', MEADOW_ROLES, MEADOW_TEXT, ['#0f1322', '#151a2b', '#1b2134', '#21283b'])

// Christmas: gold leads; holly red, pine green, ice blue for "pro".
const XMAS_ROLES = { accent: '#e8b04a', danger: '#de4e4a', success: '#5fb872', warning: '#e8894a', pro: '#9db4e0' }
const XMAS_TEXT = { primary: '#f7f0e3', secondary: '#d9dccf', muted: '#aeb6ad' }
const X_DUSK = palette('Christmas · snowy dusk', XMAS_ROLES, XMAS_TEXT, ['#121c1c', '#172323', '#1d2a29', '#22302f'])
const X_TWILIGHT = palette('Christmas · first lights', XMAS_ROLES, XMAS_TEXT, ['#101a1e', '#152126', '#1b282d', '#202e33'])
const X_NIGHT = palette('Christmas · silent night', XMAS_ROLES, XMAS_TEXT, ['#0c1320', '#111a28', '#172131', '#1c2737'])

// New Year's Eve: champagne gold leads; coral red, mint green, violet for "pro".
const NY_ROLES = { accent: '#e9c46a', danger: '#ef5b6b', success: '#5cc8a0', warning: '#f0a35e', pro: '#c77dff' }
const NY_TEXT = { primary: '#f3f1fa', secondary: '#d5d3e6', muted: '#aeabc6' }
const N_DUSK = palette("New Year's Eve · ten o'clock", NY_ROLES, NY_TEXT, ['#131735', '#191d3d', '#1f2446', '#252a4d'])
const N_TWILIGHT = palette("New Year's Eve · eleven", NY_ROLES, NY_TEXT, ['#10132e', '#161a36', '#1c203f', '#222746'])
const N_NIGHT = palette("New Year's Eve · midnight", NY_ROLES, NY_TEXT, ['#0a0c22', '#10132b', '#161a34', '#1c203b'])

// Diwali: marigold leads; gold for warning, rani pink for "pro".
const DW_ROLES = { accent: '#ff9f43', danger: '#e5484d', success: '#58c28a', warning: '#f0c04a', pro: '#e573c7' }
const DW_TEXT = { primary: '#fbf1e4', secondary: '#e3d3cf', muted: '#bba8ae' }
const D_DUSK = palette('Diwali · evening', DW_ROLES, DW_TEXT, ['#1d1220', '#24172a', '#2b1c32', '#31213a'])
const D_TWILIGHT = palette('Diwali · lamps lighting', DW_ROLES, DW_TEXT, ['#180f1d', '#1f1525', '#261b2d', '#2c2034'])
const D_NIGHT = palette('Diwali · festival night', DW_ROLES, DW_TEXT, ['#120a16', '#18101e', '#1f1626', '#251b2d'])

export const PALETTES: Record<Season, Record<Phase, Look>> = {
  meadow: { dusk: M_DUSK, twilight: M_TWILIGHT, night: M_NIGHT, sync: M_NIGHT },
  christmas: { dusk: X_DUSK, twilight: X_TWILIGHT, night: X_NIGHT, sync: X_NIGHT },
  newyear: { dusk: N_DUSK, twilight: N_TWILIGHT, night: N_NIGHT, sync: N_NIGHT },
  diwali: { dusk: D_DUSK, twilight: D_TWILIGHT, night: D_NIGHT, sync: D_NIGHT },
}

// Frosted panels tinted to the sky, so the words stay easy to read.
export const GLASS: Record<Season, Record<Phase, ThemeBackdropGlass>> = {
  meadow: {
    dusk: { blur: 14, tint: '#1c1626', opacity: 0.58 },
    twilight: { blur: 14, tint: '#161727', opacity: 0.6 },
    night: { blur: 16, tint: '#0f1322', opacity: 0.62 },
    sync: { blur: 16, tint: '#0f1322', opacity: 0.62 },
  },
  christmas: {
    dusk: { blur: 14, tint: '#121c1c', opacity: 0.6 },
    twilight: { blur: 14, tint: '#101a1e', opacity: 0.62 },
    night: { blur: 16, tint: '#0c1320', opacity: 0.64 },
    sync: { blur: 16, tint: '#0c1320', opacity: 0.64 },
  },
  newyear: {
    dusk: { blur: 14, tint: '#131735', opacity: 0.6 },
    twilight: { blur: 14, tint: '#10132e', opacity: 0.62 },
    night: { blur: 16, tint: '#0a0c22', opacity: 0.64 },
    sync: { blur: 16, tint: '#0a0c22', opacity: 0.64 },
  },
  diwali: {
    dusk: { blur: 14, tint: '#1d1220', opacity: 0.6 },
    twilight: { blur: 14, tint: '#180f1d', opacity: 0.62 },
    night: { blur: 16, tint: '#120a16', opacity: 0.64 },
    sync: { blur: 16, tint: '#120a16', opacity: 0.64 },
  },
}

// The conversation's own rows. Every box is nearly opaque, so the words keep
// strong contrast whatever drifts or falls behind them.
type Chat = {
  text: ThemeColor
  heading: ThemeColor
  card: ThemeColor
  cardLow: ThemeColor
  cardEdge: ThemeColor
  bubble: ThemeColor
  bubbleEdge: ThemeColor
  glow: ThemeColor
  row: ThemeColor
  rowText: ThemeColor
  rowEdge: ThemeColor
}

function chat(c: Chat): ThemeStyle {
  return {
    Text: { color: c.text, lineHeight: 23 },
    Heading: { color: c.heading, fontFamily: ['serif'], fontWeight: 'semibold', letterSpacing: 0.3 },
    UserMessage: {
      color: c.text,
      backgroundColor: c.bubble,
      borderColor: c.bubbleEdge,
      borderWidth: 1,
      radius: [18, 18, 6, 18],
      paddingX: 16,
      paddingY: 11,
      shadow: { y: 4, blur: 18, color: c.glow },
    },
    AssistantMessage: {
      color: c.text,
      backgroundColor: c.card,
      fill: { gradient: { stops: [c.card, c.cardLow], angle: 180 } },
      borderColor: c.cardEdge,
      borderWidth: 1,
      radius: 16,
      paddingX: 18,
      paddingY: 14,
      shadow: { y: 6, blur: 22, color: '#0000004d' },
    },
    ToolUse: {
      color: c.rowText,
      backgroundColor: c.row,
      borderColor: c.rowEdge,
      borderWidth: 1,
      radius: 10,
      paddingX: 10,
      paddingY: 4,
    },
  }
}

// Meadow: your messages a warm lantern, replies a card of evening sky,
// tool rows edged in sage like grass in the dark.
const meadowChat = (card: ThemeColor, cardLow: ThemeColor, bubble: ThemeColor, row: ThemeColor) =>
  chat({
    text: '#f4ecdb',
    heading: '#f5c46b',
    card,
    cardLow,
    cardEdge: '#f5c46b2e',
    bubble,
    bubbleEdge: '#f5c46b70',
    glow: '#f5c46b1f',
    row,
    rowText: '#d8cfd8',
    rowEdge: '#9cc58a40',
  })

// Christmas: your messages holly red with a gold edge, replies a pine-green
// card, tool rows edged in frost.
const xmasChat = (card: ThemeColor, cardLow: ThemeColor, row: ThemeColor) =>
  chat({
    text: '#f7f0e3',
    heading: '#e8b04a',
    card,
    cardLow,
    cardEdge: '#e8b04a33',
    bubble: '#5a1d22f2',
    bubbleEdge: '#e8b04a80',
    glow: '#de4e4a29',
    row,
    rowText: '#d9dccf',
    rowEdge: '#cfe0f040',
  })

// New Year's Eve: your messages violet with a gold edge, replies a midnight
// card, tool rows edged in firework cyan.
const nyChat = (card: ThemeColor, cardLow: ThemeColor, row: ThemeColor) =>
  chat({
    text: '#f3f1fa',
    heading: '#e9c46a',
    card,
    cardLow,
    cardEdge: '#e9c46a33',
    bubble: '#3b1f52f2',
    bubbleEdge: '#e9c46a80',
    glow: '#c77dff2e',
    row,
    rowText: '#d5d3e6',
    rowEdge: '#6fd8ff40',
  })

// Diwali: your messages a deep saffron with a marigold edge, replies a plum
// card, tool rows edged in rani pink.
const dwChat = (card: ThemeColor, cardLow: ThemeColor, row: ThemeColor) =>
  chat({
    text: '#fbf1e4',
    heading: '#ff9f43',
    card,
    cardLow,
    cardEdge: '#f0c04a33',
    bubble: '#5a2318f2',
    bubbleEdge: '#ff9f4380',
    glow: '#ff9f432e',
    row,
    rowText: '#e3d3cf',
    rowEdge: '#e573c740',
  })

export const CHAT: Record<Season, Record<Phase, ThemeStyle>> = {
  meadow: {
    dusk: meadowChat('#2a2238f0', '#211a2cf0', '#3b2c22f2', '#231c2feb'),
    twilight: meadowChat('#23273bf0', '#1b1d2ff0', '#352b23f2', '#1d2033eb'),
    night: meadowChat('#1b2136f0', '#131828f0', '#2f2720f2', '#151a2beb'),
    sync: meadowChat('#1b2136f0', '#131828f0', '#2f2720f2', '#151a2beb'),
  },
  christmas: {
    dusk: xmasChat('#1d3530f0', '#152824f0', '#172323eb'),
    twilight: xmasChat('#1a3030f0', '#132426f0', '#152126eb'),
    night: xmasChat('#172b2ef0', '#101f24f0', '#111a28eb'),
    sync: xmasChat('#172b2ef0', '#101f24f0', '#111a28eb'),
  },
  newyear: {
    dusk: nyChat('#1f2448f0', '#171b3af0', '#191d3deb'),
    twilight: nyChat('#1c2042f0', '#141834f0', '#161a36eb'),
    night: nyChat('#171a38f0', '#0f122af0', '#10132beb'),
    sync: nyChat('#171a38f0', '#0f122af0', '#10132beb'),
  },
  diwali: {
    dusk: dwChat('#2b1c32f0', '#21152af0', '#24172aeb'),
    twilight: dwChat('#271a2ef0', '#1d1324f0', '#1f1525eb'),
    night: dwChat('#21162af0', '#170f1ef0', '#18101eeb'),
    sync: dwChat('#21162af0', '#170f1ef0', '#18101eeb'),
  },
}
