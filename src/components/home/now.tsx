import { now } from '@/lib/content'
import { formatDay } from '@/lib/format'

export function Now() {
  return (
    <section aria-labelledby="now-title" className="section-gap md:grid md:grid-cols-12 md:gap-x-6">
      <h2 id="now-title" className="text-h2 font-semibold md:col-span-4">
        Now
      </h2>
      <div className="mt-6 md:col-span-7 md:col-start-6 md:mt-0">
        <ul className="space-y-3">
          {now.lines.map((line) => (
            <li key={line} className="max-w-[40em]">
              {line}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-small text-ink-3">
          Updated <time dateTime={now.updated}>{formatDay(now.updated)}</time>
        </p>
      </div>
    </section>
  )
}
