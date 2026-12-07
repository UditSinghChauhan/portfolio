import type { NextConfig } from 'next'
import { buildSourceDay } from './src/lib/site-day'

const isDev = process.env.NODE_ENV === 'development'

// Hosts the case studies may wake with a fail-silent ping (Phase 4 adds the rest as they are verified).
const wakeHosts = ['https://marketlab-app.onrender.com']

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
  // Read once at build: the footer's "Last updated" is never typed by hand (src/lib/content.ts).
  env: { SITE_SOURCE_DAY: buildSourceDay() },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Next 16 serves only allow-listed qualities; 70 keeps the hero portrait (the LCP image) light.
  images: { formats: ['image/avif', 'image/webp'], qualities: [70, 75] },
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
