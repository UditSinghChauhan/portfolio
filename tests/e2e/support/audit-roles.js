// Colour-role audit, evaluated in the page. Three checks, each able to fail:
//  1. ROLES: each selector's computed colour equals the token DESIGN.md assigns to it.
//  2. PALETTE: every element with its own visible text uses a palette token (catches strays no role names).
//  3. ACCENT: every computed use of --accent matches one of the allowed selectors.
// Selectors that match nothing visible on this page are skipped and left out of `matched`; the caller checks
// that every selector matched on at least one page, which catches typos without failing pages that lack it.
window.auditRoles = (roles, accentAllowed) => {
  // Resolve tokens through the browser: minified CSS may write #FFFFFF as #FFF, but computed colours agree.
  const probe = document.createElement('span')
  document.body.appendChild(probe)
  const tok = (n) => {
    probe.style.color = `var(--${n})`
    return hex(getComputedStyle(probe).color)
  }
  const hex = (c) => {
    const m = String(c).match(/\d+(\.\d+)?/g)
    return m
      ? '#' +
          m
            .slice(0, 3)
            .map((x) => Math.round(+x).toString(16).padStart(2, '0'))
            .join('')
            .toUpperCase()
      : c
  }
  const failures = []
  const matched = []
  let checked = 0
  for (const [sel, role] of Object.entries(roles)) {
    const els = [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length)
    if (!els.length) continue
    matched.push(sel)
    for (const e of els) {
      checked++
      const got = hex(getComputedStyle(e).color)
      if (got !== tok(role)) failures.push(`ROLE ${sel}: ${got}, expected ${role} ${tok(role)}`)
    }
  }
  const palette = new Set(['ink', 'ink-2', 'ink-3', 'accent', 'on-accent', 'paper'].map(tok))
  const label = (e) =>
    `${e.tagName.toLowerCase()}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : ''}`
  document.querySelectorAll('body *').forEach((e) => {
    if (e.closest('svg, pre, script, style')) return
    const own = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
    if (!own || !e.getClientRects().length) return
    const got = hex(getComputedStyle(e).color)
    if (!palette.has(got)) failures.push(`PALETTE ${label(e)}: ${got} is not a palette token`)
  })
  const acc = tok('accent')
  document.querySelectorAll('body *').forEach((e) => {
    if (e === probe) return // the audit's own colour probe
    const s = getComputedStyle(e)
    const uses = []
    if (hex(s.color) === acc) uses.push('color')
    if (hex(s.backgroundColor) === acc) uses.push('background')
    if (s.textDecorationLine !== 'none' && hex(s.textDecorationColor) === acc)
      uses.push('underline')
    if (e.closest('svg') && hex(s.fill) === acc) uses.push('fill')
    if (e.closest('svg') && s.stroke !== 'none' && hex(s.stroke) === acc) uses.push('stroke')
    if (uses.length && !accentAllowed.some((a) => e.matches(a)))
      failures.push(`ACCENT ${label(e)}: ${uses.join(',')}`)
  })
  probe.remove()
  return { failures, checked, matched }
}
