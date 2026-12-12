import type { Project } from '@/lib/content'

type Tldr = NonNullable<Project['tldr']>

const term = 'text-small text-ink-3 md:pt-[0.2em]'
// On phones each term sits above its text, pairs spaced apart; from md the pairs join one two-column grid.
const pair = 'md:contents [&+&]:mt-4'

/**
 * The case study's opening definition list (DESIGN.md, Components: TL;DR). Links are standalone controls, so
 * each gets a 44 px target. A demo on a plan that sleeps gets its wake note on its own line under the links.
 */
export function CaseStudyTldr({ project, tldr }: { project: Project; tldr: Tldr }) {
  const links = [
    ...(project.demo ? [{ label: 'Live demo', href: project.demo }] : []),
    ...project.links,
    ...(project.repo ? [{ label: 'Repository', href: project.repo }] : []),
  ]
  const rows: [string, string][] = [
    ['What it is', tldr.what],
    ['The hard part', tldr.hard],
    ['Check it', tldr.check],
  ]
  return (
    <dl
      data-tldr
      className="rounded-card bg-surface p-5 shadow-[inset_0_0_0_1px_var(--ring)] md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-6 md:gap-y-4 md:p-8 lg:max-w-[47rem]"
    >
      {rows.map(([label, text]) => (
        <div key={label} className={pair}>
          <dt className={term}>{label}</dt>
          <dd className="min-w-0">{text}</dd>
        </div>
      ))}
      <div className={pair}>
        <dt className={term}>Links</dt>
        <dd className="min-w-0">
          <ul className="flex flex-wrap items-center gap-x-6 text-small">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="hit-44 justify-start text-ink link-quiet">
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
        </dd>
      </div>
    </dl>
  )
}
