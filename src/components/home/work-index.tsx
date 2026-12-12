import Link from 'next/link'
import { ProjectCard } from '@/components/project-card'
import { bentoSpan } from '@/lib/bento'
import { featuredProjects } from '@/lib/content'

/**
 * Selected work as a bento of project cards (DESIGN.md, Components): each card leads with the product's
 * real screenshot, so a reader scanning the page sees the work itself, on desktop and on phones alike.
 */
export function WorkIndex() {
  return (
    // After the hero the gap is 56 px on desktop, so "Selected work" peeks above the fold at 1366 x 650; it
    // still exceeds every gap inside a section (largest: heading to list, 40 px plus the heading's leading).
    <section aria-labelledby="work-title" className="section-gap md:mt-14">
      <div className="mb-8 flex flex-col gap-2 md:mb-10 md:flex-row md:items-baseline md:justify-between">
        <h2 id="work-title" className="text-h2 font-semibold">
          Selected work
        </h2>
        {/* On phones this link is the last row of the list instead (below). */}
        <Link
          href="/work"
          className="hit-44 hidden justify-start text-small text-ink-2 link-quiet md:inline-flex"
        >
          All work&nbsp;<span aria-hidden="true">→</span>
        </Link>
      </div>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-6">
        {featuredProjects.map((p, i) => (
          <ProjectCard
            key={p.slug}
            project={p}
            index={i}
            span={bentoSpan(i, featuredProjects.length)}
          />
        ))}
        <li className="md:hidden">
          <Link href="/work" className="btn w-full btn-secondary">
            All work&nbsp;<span aria-hidden="true">→</span>
          </Link>
        </li>
      </ul>
    </section>
  )
}
