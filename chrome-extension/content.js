// Draws the season's scene over claude.ai and grows it with the conversation.
//
// claude.ai doesn't share its context window with extensions, so the fill is
// an estimate: the conversation's text on the page, at about four characters
// a token, against a 200,000-token window.
;(() => {
  const S = globalThis.FireflyScenes
  if (!S) return

  const DEFAULTS = { enabled: true, season: 'christmas', opacity: 0.6, preview: -1 }
  const WINDOW_TOKENS = 200000
  let settings = { ...DEFAULTS }
  let fill = 0
  let drawn = ''

  const layer = document.createElement('div')
  layer.id = 'ffm-backdrop'
  layer.setAttribute('aria-hidden', 'true')
  Object.assign(layer.style, {
    position: 'fixed',
    inset: '0',
    pointerEvents: 'none',
    zIndex: '2147483000',
    // Screen lets only the bright parts through: fireflies, lights, flames,
    // fireworks, snow and stars. The dark sky leaves the page as it is.
    mixBlendMode: 'screen',
    transition: 'opacity 600ms ease',
  })

  const bucket = n => Math.max(0, Math.min(100, Math.round(n / 2) * 2))

  function estimateFill() {
    const root = document.querySelector('main') ?? document.body
    const chars = (root?.innerText ?? '').length
    return bucket(((chars / 4) / WINDOW_TOKENS) * 100)
  }

  function sceneFor(season, f) {
    if (season === 'christmas') return S.buildChristmas(f)
    if (season === 'newyear') return S.buildNewYear(f, S.celebratedYear(Date.now()))
    if (season === 'diwali') return S.buildDiwali(f)
    return S.buildScene(f)
  }

  // The animation rules come from scenes.css; ids are prefixed so they can't
  // meet one of the page's own.
  function prepare(svg) {
    return svg
      .replace(/<style>[\s\S]*?<\/style>/, '')
      .replace(/id="([\w-]+)"/g, 'id="ffm-$1"')
      .replace(/url\(#([\w-]+)\)/g, 'url(#ffm-$1)')
      .replace(/href="#([\w-]+)"/g, 'href="#ffm-$1"')
  }

  let policy
  function setMarkup(el, markup) {
    try {
      el.innerHTML = markup
      return
    } catch {
      // The page enforces Trusted Types: go through a policy of our own.
    }
    policy ??= globalThis.trustedTypes?.createPolicy('firefly-meadow', { createHTML: s => s })
    el.innerHTML = policy ? policy.createHTML(markup) : ''
  }

  function draw() {
    if (!settings.enabled) {
      layer.remove()
      drawn = ''
      return
    }
    if (!layer.isConnected) document.documentElement.appendChild(layer)
    layer.style.opacity = String(settings.opacity)
    const season = ['meadow', 'christmas', 'newyear', 'diwali'].includes(settings.season) ? settings.season : 'christmas'
    const shown = settings.preview >= 0 ? settings.preview : fill
    const key = `${season}:${shown}`
    if (key === drawn) return
    drawn = key
    layer.className = `ffm-s-${season}`
    setMarkup(layer, prepare(sceneFor(season, shown / 100)))
    // Over the page, keep only what glows: lights, flames, fireflies,
    // fireworks, snow and stars. The sky, hills, houses and ground are the
    // scene's top-level shapes, and drawn over text they would wash it out.
    const svg = layer.querySelector('svg')
    for (const el of svg ? [...svg.children] : []) {
      if (el.tagName === 'rect' || el.tagName === 'path' || el.tagName === 'ellipse') el.remove()
    }
  }

  let pending = 0
  function remeasure() {
    clearTimeout(pending)
    pending = setTimeout(() => {
      const next = estimateFill()
      if (next !== fill) {
        fill = next
        draw()
      }
    }, 1500)
  }

  new MutationObserver(remeasure).observe(document.body, { childList: true, subtree: true, characterData: true })

  chrome.storage.sync.get(DEFAULTS, stored => {
    settings = { ...DEFAULTS, ...stored }
    fill = estimateFill()
    draw()
  })

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync') return
    for (const [k, { newValue }] of Object.entries(changes)) settings[k] = newValue ?? DEFAULTS[k]
    draw()
  })

  // The popup asks how full this conversation looks.
  chrome.runtime.onMessage.addListener((message, _sender, reply) => {
    if (message?.type === 'ffm-fill') reply({ fill })
  })
})()
