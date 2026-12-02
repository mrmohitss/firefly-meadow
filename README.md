# Firefly Meadow

A cozy Claude Code mod. An animated scene sits behind the conversation, the app's colors and chat bubbles match it, and the scene changes as your context window fills. It comes with four seasons: a Christmas evening (on by default), New Year's Eve, Diwali, and a firefly meadow.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install firefly-meadow --marketplace mrmohitss/firefly-meadow
```

Answer `y` to add the marketplace, then pick a scope. Or from a shell:

```bash
claude plugin install firefly-meadow --marketplace mrmohitss/firefly-meadow
```

**Where it shows:** the backdrop, colors, chat styling and sound draw in the Claude desktop app. The mobile app draws the backdrop and colors. The terminal shows the status line.

## claude.ai in Chrome

Claude Code mods only draw inside Claude Code, so the regular Claude chat isn't themed by the mod. For claude.ai in Chrome, this repository also has a small extension in [`chrome-extension/`](chrome-extension). It layers the season's glowing parts over the page: lights, flames, fireflies, fireworks, snow and stars. Like the mod, the scene grows as the conversation does, so a longer chat lights more of the tree, more lamps or more fireflies.

To install it:

1. Download this repository (**Code → Download ZIP**) and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Click **Load unpacked** and pick the `chrome-extension` folder.
4. Open claude.ai. Click the extension's icon to pick the season, set its strength, or preview a fill.

Notes:

- It looks best with claude.ai in dark mode.
- claude.ai doesn't share its context window with extensions, so the fill is an estimate from the conversation's length on the page, at about four characters a token against a 200,000-token window.
- The desktop app's Chat tab runs no extensions, so it can't be themed this way.
- After changing the scenes in `hooks/`, rebuild the extension with `node chrome-extension/build.mjs`.

## Commands

| Command | What it does |
|---|---|
| `/meadow christmas` | Switch to the Christmas evening. Your pick is remembered. |
| `/meadow newyear` | Switch to New Year's Eve |
| `/meadow diwali` | Switch to Diwali |
| `/meadow fireflies` | Switch to the firefly meadow |
| `/meadow 90` | Preview the scene at any fill, from 0 to 100 |
| `/meadow` | Go back to your live context fill |

## Christmas evening

![The Christmas scene at 8%, 45%, 78% and 94% context full](docs/christmas-examples.png)

- **The scene:** a tree with a gold star, a cabin with a lit window and chimney smoke, and pines on snowy hills.
- **As context fills:** more tree lights come on (6 to 60), the snow falls heavier, and the sky goes from snowy dusk to silent night. From 85%, every light twinkles together and you get a nudge to start a fresh chat.
- **Colors and chat:** gold accents. Your messages are holly-red bubbles with a gold edge, Claude's replies are pine-green cards, and headings are gold serif.
- **Sound:** a crackling fire, distant sleigh bells, and a three-bell chime when Claude finishes.

## New Year's Eve

![New Year's Eve at 8%, 45%, 78% and 94% context full](docs/newyear-examples.png)

- **The scene:** a city skyline with lit windows under a night sky full of fireworks.
- **As context fills:** more fireworks go up (3 to 26) and the clock runs from 10 pm toward midnight, shown in the status line. At 85% it's midnight: the finale bursts in two waves, the coming year lights up, and you get a nudge to start the new year with a fresh chat.
- **Colors and chat:** midnight blue with champagne-gold accents. Your messages are violet bubbles with a gold edge, Claude's replies are midnight cards, and tool rows are edged in firework cyan.
- **Sound:** the city's low hum, distant firework thumps and crackle, and clinking glasses when Claude finishes.
- **Always the right year:** the year is worked out from today's date. From July it shows next year, and until then this one, so New Year's Day still shows the year that just began.
- **Gentle on the eyes:** each burst blooms and fades slowly, once every few seconds, with no flashing.

## Diwali

![Diwali at 8%, 45%, 78% and 94% context full](docs/diwali-examples.png)

- **The scene:** a moonless festival night over a rooftop courtyard: clay diyas along the ledge, rangoli on the floor, a marigold garland, strings of lights between the houses, and sky lanterns drifting up.
- **As context fills:** more diyas are lit (6 to 34) and more lanterns rise (2 to 14), as evening turns to festival night. From 85% every flame flickers together and you get a nudge toward a fresh chat.
- **Colors and chat:** deep plum with marigold and gold accents. Your messages are saffron bubbles with a marigold edge, Claude's replies are plum cards, and tool rows are edged in rani pink.
- **Sound:** a warm low drone, small bells now and then, crackers far off, and a small bell when Claude finishes.

## Firefly meadow

![The meadow at 8%, 45%, 78% and 94% context full](docs/meadow-examples.png)

| Context used | Sky | Fireflies |
|---|---|---|
| 0–29% | Dusk: peach and lavender, a low warm glow | 6 to ~40 |
| 30–69% | Twilight: stars fade in | ~40 to ~95 |
| 70–84% | Night: the moon rises | ~95 to ~120 |
| 85%+ | The fireflies blink in sync, a hint to start a fresh chat | up to 140 |

- **Colors and chat:** plum at dusk, slate at twilight, indigo at night, with firefly-amber accents. Your messages are warm lantern bubbles, and replies are cards of evening sky.
- **Sound:** a soft breeze, distant crickets, and a two-note chime when Claude finishes.

## Status line

A mini scene with your fill, such as `❄❄❄❄❄····· 45% first lights`, `✺✺✺✺✺····· 45% counting down · 11:04 pm`, `✷✷✷✷✷····· 45% lamps lighting` or `✦✦✦✦······· 34% twilight`.

## Accessibility

- **Reduced motion:** every firefly, light, snowflake, firework, flame and lantern has a resting place, so the scene still looks finished when it stands still.
- **Readable text:** message and tool-row boxes are nearly opaque, so the words keep strong contrast over the scene.

## Developing

`claude plugin validate .` checks the mod, and `claude plugin test .` runs the tests in `tests/`. The scenes are pure functions in `hooks/scene.ts`, `hooks/christmas.ts`, `hooks/newyear.ts` and `hooks/diwali.ts`, and the colors and chat styles are in `hooks/palette.ts`.
