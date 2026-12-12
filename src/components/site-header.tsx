import Link from 'next/link'
import { site } from '@/lib/content'
import { Monogram } from './monogram'
import { NavLinks } from './nav-links'
import { ThemeToggle } from './theme-toggle'

export function SiteHeader() {
  return (
    <header className="site-header py-1.5 md:py-2.5">
      <div className="container-page flex items-center justify-between gap-2 md:gap-6">
        <Link
          href="/"
          aria-label={`${site.name}, home`}
          className="hit-44 gap-3 text-small font-semibold"
        >
          <Monogram className="size-7 shrink-0" />
          <span className="hidden md:inline">{site.name}</span>
        </Link>
        <div className="flex items-center gap-2 md:gap-12">
          <NavLinks />
          {/* On phones the toggle lives in the footer: five 44 px targets do not fit beside the monogram. */}
          <span className="hidden md:block">
            <ThemeToggle />
          </span>
        </div>
      </div>
    </header>
  )
}
