'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Copies the address and confirms on the button itself. Both labels share one grid cell, so the button
 * never changes width (no layout shift). If the clipboard is unavailable, it falls back to the mail app.
 */
export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="hit-44 justify-start text-left text-small font-semibold text-ink link-quiet md:min-w-0"
    >
      {/* Both labels always occupy the cell; only visibility changes, so the width never does. */}
      <span className="grid" aria-hidden="true">
        <span className={`col-start-1 row-start-1 ${copied ? 'invisible' : ''}`}>Copy</span>
        <span className={`col-start-1 row-start-1 ${copied ? '' : 'invisible'}`}>Copied</span>
      </span>
      <span className="sr-only">Copy email address</span>
      <span className="sr-only" aria-live="polite">
        {copied ? 'Email address copied' : ''}
      </span>
    </button>
  )
}
