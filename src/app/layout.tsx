import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Schibsted_Grotesk } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { PersonJsonLd } from '@/components/json-ld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { site } from '@/lib/content'
import { siteUrl } from '@/lib/site-url'
import { themeScript } from '@/lib/theme-script'
import './globals.css'

// Every route must be fully prerendered: the build fails if anything does request-time work.
export const ensureStatic = 'navigation'

const sans = Schibsted_Grotesk({
  subsets: ['latin'],
  variable: '--font-schibsted',
  display: 'swap',
})
const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  preload: false, // code only; never on the critical path
})

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: site.name, template: `%s — ${site.name}` },
  description: site.positioning,
  authors: [{ name: site.name, url: site.links.github }],
  creator: site.name,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    siteName: site.name,
    title: site.name,
    description: site.positioning,
    locale: 'en_IN',
    url: '/',
  },
  twitter: { card: 'summary_large_image', title: site.name, description: site.positioning },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfbfc' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0b0c' },
  ],
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Sets data-theme before first paint. suppressHydrationWarning covers that one attribute. */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a
          href="#main"
          className="absolute -top-24 left-4 z-30 rounded-control bg-ink px-4 py-2 text-small text-paper focus:top-2"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" tabIndex={-1} className="container-page outline-none">
          {children}
        </main>
        <SiteFooter />
        <PersonJsonLd />
        {/* The analytics script only exists on Vercel; elsewhere it would 404 and log an error. */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  )
}
