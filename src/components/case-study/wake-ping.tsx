'use client'

import { useEffect } from 'react'

/**
 * Wakes a live demo on a plan that sleeps: one request to its health URL when the case study opens, so it is
 * up by the time the reader clicks through. Fail-silent: an opaque no-cors request, no credentials, errors
 * ignored. The origin must be in connect-src (src/lib/wake.ts). Rendered on Vercel only, so local runs,
 * tests and Lighthouse never wake production.
 */
export function WakePing({ url }: { url: string }) {
  useEffect(() => {
    fetch(url, { mode: 'no-cors', cache: 'no-store', credentials: 'omit' }).catch(() => {})
  }, [url])
  return null
}
