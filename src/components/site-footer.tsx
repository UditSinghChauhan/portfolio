import Link from 'next/link'
import { CopyEmail } from '@/components/copy-email'
import { lastUpdated, site } from '@/lib/content'
import { formatDay } from '@/lib/format'
import { ThemeToggle } from './theme-toggle'

const profiles = [
  { href: site.links.github, label: 'GitHub' },
  { href: site.links.linkedin, label: 'LinkedIn' },
  { href: site.links.x, label: 'X' },
] as const

/** Contact block on every page, then the colophon line. Padding is sized to the content: no empty band. */
export function SiteFooter() {
  return (
    <footer
      aria-labelledby="footer-title"
      className="mt-24 bg-surface pt-12 pb-6 md:mt-40 md:pt-16"
    >
      <div className="container-page">
        <h2 id="footer-title" className="text-h2 font-semibold">
          Open to work and collaboration
        </h2>
        <ul data-footer-contact className="mt-4 flex flex-wrap items-center gap-x-5 text-small">
          <li className="flex items-center gap-x-4">
            <a href={`mailto:${site.email}`} className="hit-44 justify-start text-ink-2 link-quiet">
              {site.email}
            </a>
            <CopyEmail email={site.email} />
          </li>
          {profiles.map(({ href, label }) => (
            <li key={label}>
              <a href={href} rel="me" className="hit-44 text-ink link-quiet md:min-w-0">
                {label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/resume" className="hit-44 text-ink link-quiet md:min-w-0">
              Resume
            </Link>
          </li>
        </ul>
        <p data-footer-ethic className="mt-4 max-w-[36em] text-ink-2">
          I own what I ship: every commit, through review, release, and whatever breaks after.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-x-6 border-t border-rule pt-2 text-small text-ink-3 md:mt-12">
          <Link href="/colophon" className="hit-44 justify-start text-ink-2 link-quiet">
            Colophon
          </Link>
          <p data-footer-updated>
            Last updated <time dateTime={lastUpdated}>{formatDay(lastUpdated)}</time>
          </p>
          {/* On phones the theme toggle lives here: the header keeps its room for the nav. */}
          <span className="ml-auto md:hidden">
            <ThemeToggle className="[&::after]:top-auto [&::after]:right-0 [&::after]:bottom-[calc(100%+6px)]" />
          </span>
        </div>
      </div>
    </footer>
  )
}
