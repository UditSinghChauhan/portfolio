import Link from 'next/link'

export default function NotFound() {
  return (
    <section aria-labelledby="nf-title" className="py-16">
      <h1 id="nf-title" className="text-h2 font-semibold">
        This page does not exist
      </h1>
      <p className="mt-4 text-ink-2">
        The address may be mistyped, or the page may have moved.{' '}
        <Link href="/" className="text-ink link-quiet">
          Go to the home page
        </Link>
        .
      </p>
    </section>
  )
}
