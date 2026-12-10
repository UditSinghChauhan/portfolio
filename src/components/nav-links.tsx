'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const items = [
  { href: '/work', label: 'Work' },
  { href: '/oss', label: 'Open source' },
  { href: '/about', label: 'About' },
  { href: '/resume', label: 'Resume' },
] as const

export function NavLinks() {
  const pathname = usePathname()
  return (
    <nav aria-label="Main">
      <ul className="flex items-center gap-2 text-small whitespace-nowrap md:gap-6">
        {items.map(({ href, label }) => {
          const current = pathname === href || pathname.startsWith(`${href}/`)
          return (
            <li key={href}>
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
