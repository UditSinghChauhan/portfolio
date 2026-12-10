import Link from 'next/link'
import { site } from '@/lib/content'
import { ThemeToggle } from './theme-toggle'

const external = [
  { href: site.links.github, label: 'GitHub' },
  { href: site.links.linkedin, label: 'LinkedIn' },
  { href: site.links.x, label: 'X' },
] as const

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-surface pt-16 pb-24 md:mt-40">
      <div className="container-page">
        <p className="text-h2 font-semibold">{site.name}</p>
        <ul className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-1 text-small">
          {external.map(({ href, label }) => (
            <li key={label}>
              {/* 44 px targets on touch; on desktop the minimum width would pad short labels like "X". */}
              <a href={href} className="hit-44 link-quiet md:min-w-0" rel="me">
                {label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/resume" className="hit-44 link-quiet">
              Resume
            </Link>
          </li>
          <li>
            <Link href="/colophon" className="hit-44 link-quiet">
              Colophon
            </Link>
          </li>
          <li className="md:hidden">
            <ThemeToggle className="[&::after]:top-auto [&::after]:right-auto [&::after]:bottom-[calc(100%+6px)] [&::after]:left-0" />
          </li>
        </ul>
      </div>
    </footer>
  )
}
