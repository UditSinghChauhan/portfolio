import type { ReactNode } from 'react'

export function PageHeading({ title, lead }: { title: string; lead?: ReactNode }) {
  return (
    <header className="pt-10 pb-10 md:pt-20 md:pb-16">
      <h1 className="text-title font-semibold">{title}</h1>
      {lead ? <p className="mt-5 max-w-[36em] text-statement text-ink-2">{lead}</p> : null}
    </header>
  )
}
