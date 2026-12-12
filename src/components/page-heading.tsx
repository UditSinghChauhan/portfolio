import type { ReactNode } from 'react'

export function PageHeading({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <header className="pt-12 pb-10 md:pt-16 md:pb-14">
      <h1 className="text-h2 font-semibold">{title}</h1>
      {lead ? <p className="mt-4 max-w-[40em] text-ink-2">{lead}</p> : null}
    </header>
  )
}
