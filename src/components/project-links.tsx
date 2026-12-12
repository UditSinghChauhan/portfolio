import type { Project } from '@/lib/content'

/**
 * A listing's links for a project whose case study is not published in this build (a draft in production):
 * its code and its live demo, with the demo's wake note where the host sleeps. Quiet (small, ink-2), each a
 * 44 px target. Once the case study is published the row links to it instead and these go away.
 */
export function ProjectLinks({ project }: { project: Project }) {
  const links = [
    ...(project.repo ? [{ label: 'Code', href: project.repo }] : []),
    ...(project.demo ? [{ label: 'Live demo', href: project.demo }] : []),
  ]
  if (links.length === 0) return null
  return (
    <div data-project-links className="mt-1">
      <ul className="flex flex-wrap items-center gap-x-6 text-small">
        {links.map((l) => (
          <li key={l.href}>
            <a href={l.href} className="hit-44 justify-start text-ink-2 link-quiet">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      {project.demo && project.demoNote ? (
        <p data-demo-note className="text-small text-ink-3">
          {project.demoNote}
        </p>
      ) : null}
    </div>
  )
}

/** The small line under a listing's summary: the status line when there is one, else the stack. */
export function projectMeta(project: Pick<Project, 'meta' | 'stack'>): string | null {
  return project.meta ?? (project.stack.length > 0 ? project.stack.join(', ') : null)
}
