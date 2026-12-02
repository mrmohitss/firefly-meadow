// Paste into Chrome's DevTools console on an open claude.ai conversation.
// It copies claude.ai's color variables and the shape of the page (tags,
// class names, test ids, background colors and sizes) to your clipboard,
// so the extension can recolor the real page. It reads no message text.
;(() => {
  const vars = {}
  const walk = rules => {
    for (const r of rules) {
      if (r.cssRules) walk(r.cssRules)
      if (!r.style || !r.selectorText) continue
      if (!/^(:root|html|body|\.dark|\.light|\[data-theme|\[data-mode|:where\(|:root\[|html\[|html\.)/.test(r.selectorText)) continue
      for (const p of r.style) {
        if (p.startsWith('--')) (vars[r.selectorText] ??= {})[p] = r.style.getPropertyValue(p).trim()
      }
    }
  }
  for (const sheet of document.styleSheets) {
    try {
      walk(sheet.cssRules)
    } catch {
      // A stylesheet from another origin: its rules can't be read.
    }
  }

  const tree = []
  const visit = (el, depth) => {
    if (depth > 18 || tree.length >= 160) return
    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    const painted = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && r.width * r.height > 1500
    if (painted || el.dataset.testid) {
      tree.push({
        d: depth,
        tag: el.tagName.toLowerCase(),
        cls: String(el.className?.baseVal ?? el.className ?? '').slice(0, 140),
        tid: el.dataset.testid,
        bg: cs.backgroundColor,
        fg: cs.color,
        w: Math.round(r.width),
        h: Math.round(r.height),
      })
    }
    for (const c of el.children) visit(c, depth + 1)
  }
  visit(document.body, 0)

  const html = document.documentElement
  const report = JSON.stringify({
    html: { cls: html.className, attrs: [...html.attributes].filter(a => a.name !== 'style').map(a => `${a.name}=${a.value}`) },
    scheme: matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
    vars,
    tree,
  })
  copy(report)
  console.log(`Copied ${report.length} characters for Claude. Paste them back into the chat.`)
})()
