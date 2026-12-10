'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Below 480 px Resume leaves the nav: it is a hero button and a footer link, and three 44 px targets
// leave the header room to breathe at 360 px.
const items = [
  { href: '/work', label: 'Work', narrow: true },
  { href: '/oss', label: 'Open source', narrow: true },
  { href: '/about', label: 'About', narrow: true },
  { href: '/resume', label: 'Resume', narrow: false },
] as const

export function NavLinks() {
  const pathname = usePathname()
  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-3 text-small whitespace-nowrap md:gap-6">
        {items.map(({ href, label, narrow }) => {
          const current = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href} className={narrow ? undefined : 'max-[479px]:hidden'}>
              <Link
                href={href}
                aria-current={current ? 'page' : undefined}
                className={`hit-44 transition-colors duration-(--duration-press) ease-(--ease-out) ${
                  current
                    ? 'text-ink underline decoration-accent decoration-2 underline-offset-[0.4em]'
                    : 'text-ink-2 hover:text-ink'
                }`}
              >
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
