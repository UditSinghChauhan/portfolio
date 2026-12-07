export const routes = [
  '/',
  '/work',
  '/work/marketlab',
  '/oss',
  '/about',
  '/resume',
  '/colophon',
] as const

/** Real phone widths, run with mobile emulation (isMobile, deviceScaleFactor 3): no desktop scrollbar. */
export const phoneWidths = [360, 375, 390] as const

export const viewports = {
  desktop: { width: 1440, height: 900 },
  laptop: { width: 1366, height: 768 },
  phone: { width: 390, height: 844 },
} as const

/** Roles for the shared layout (DESIGN.md). Phase 3+ extend this per page. */
export const layoutRoles: Record<string, string> = {
  'header a[aria-label$=", home"]': 'ink',
  'nav a:not([aria-current])': 'ink-2',
  'nav a[aria-current="page"]': 'ink',
  'button[aria-label*="theme"]': 'ink-2',
  'main h1': 'ink',
  // Footer contact block: heading and profile links in ink, the ethic line ink-2, the colophon row quieter.
  '#footer-title': 'ink',
  '[data-footer-contact] a:not([href^="mailto:"])': 'ink',
  '[data-footer-ethic]': 'ink-2',
  'footer a[href="/colophon"]': 'ink-2',
  '[data-footer-updated]': 'ink-3',
  '[data-mark="Found & fixed"]': 'accent',
  '[data-mark="Proposed & built"]': 'ink-2',
  // Home hero hierarchy (DESIGN.md): name and positioning in ink, proof and availability in ink-2
  // (availability moved from ink-3 at the Phase 3 gate).
  '[data-hero-body] > p:nth-of-type(1)': 'ink',
  '[data-hero-body] > p:nth-of-type(2)': 'ink-2',
  '[data-hero-body] > p:nth-of-type(2) a': 'ink-2',
  '[data-hero-body] > p:nth-of-type(3) span': 'ink-2',
  'a[href^="mailto:"]': 'ink-2',
  '[data-hero-contact] a:not([href^="mailto:"])': 'ink-2',
  '.btn-primary': 'on-accent',
  '.btn-secondary': 'ink',
  // Home work index, ledger and Now
  '[data-row] h3': 'ink',
  '[data-row-arrow]': 'ink-2',
  '[data-oss-context]': 'ink-2',
  '[data-row] p:nth-of-type(1)': 'ink-2',
  '[data-row] p:nth-of-type(2)': 'ink-3',
  '[data-preview] figcaption': 'ink-3',
  '[aria-labelledby="oss-title"] time': 'ink-3',
  '[aria-labelledby="now-title"] li': 'ink',
}

/** The seven allowed accent uses that can appear in the layout. */
export const accentAllowed = [
  'nav a[aria-current="page"]', // current-item underline
  'header svg rect', // monogram dot
  '[data-mark="Found & fixed"]', // the only accent mark in the ledger
  '.btn-primary', // primary button fill
  '.link-quiet:hover', // link underline on hover
  ':focus-visible', // focus ring (outline is not inspected here, kept for completeness)
]
