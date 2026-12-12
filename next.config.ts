import type { NextConfig } from 'next'
import { buildSourceDay } from './src/lib/site-day'
import { wakeHosts } from './src/lib/wake'

const isDev = process.env.NODE_ENV === 'development'

const csp = [
  "default-src 'self'",
  // Measured 2026-11-30: with script-src 'self' a static page blocks 13 inline scripts (theme, Turbopack
  // bootstrap, RSC payload) and never hydrates. Nonces would force dynamic rendering, so: 'unsafe-inline'.
  // No style-src: default-src 'self' covers it; the same probe found no inline styles.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  // Development only: Turbopack's dev server injects CSS as inline <style> tags.
  ...(isDev ? ["style-src 'self' 'unsafe-inline'"] : []),
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self' ${wakeHosts.join(' ')}`,
  "object-src 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
]

const nextConfig: NextConfig = {
  // CI also builds the site as Vercel production does (VERCEL_ENV=production, drafts left out) into its own
  // folder, so the production-mode e2e tests and the normal build can sit side by side.
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Read once at build: the footer's "Last updated" is never typed by hand (src/lib/content.ts).
  env: { SITE_SOURCE_DAY: buildSourceDay() },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Next 16 serves only allow-listed qualities; 70 keeps the hero portrait (the LCP image) light, and 55 the
  // project-card screenshots (UI captures hold up at 55 in AVIF, and the first one is the LCP image on /work).
  images: { formats: ['image/avif', 'image/webp'], qualities: [55, 70, 75] },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }]
  },
}

export default nextConfig
