export const routes = [
  '/',
  '/work',
  '/work/marketlab',
  '/oss',
  '/about',
  '/resume',
  '/colophon',
] as const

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
  'footer p': 'ink',
  'footer a': 'ink',
  '[data-mark="Found & fixed"]': 'accent',
  '[data-mark="Proposed & built"]': 'ink-2',
}

/** The seven allowed accent uses that can appear in the layout. */
export const accentAllowed = [
  'nav a[aria-current="page"]', // current-item underline
  'header svg rect', // monogram dot
  '[data-mark="Found & fixed"]', // the only accent mark in the ledger
  '.link-quiet:hover', // link underline on hover
  ':focus-visible', // focus ring (outline is not inspected here, kept for completeness)
]
