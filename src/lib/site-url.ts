/**
 * The site's absolute origin. Every absolute URL (metadata, OG, sitemap, JSON-LD) comes from here.
 * Production builds on Vercel must set NEXT_PUBLIC_SITE_URL; previews fall back to the deployment URL.
 */
export function siteUrl(): URL {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL
  if (explicit) return new URL(explicit)
  if (process.env.VERCEL_ENV === 'production') {
    throw new Error('NEXT_PUBLIC_SITE_URL must be set for production builds.')
  }
  if (process.env.VERCEL_URL) return new URL(`https://${process.env.VERCEL_URL}`)
  return new URL('http://localhost:3000')
}
