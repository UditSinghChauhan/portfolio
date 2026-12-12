/**
 * Live demos on free plans that sleep. A case study may send one fail-silent request to its demo's health
 * URL when the page opens, so the demo is awake by the time the reader clicks through. The CSP's
 * connect-src allows exactly these origins (next.config.ts); a unit test checks every project's wake URL
 * against this list.
 */
export const wakeHosts = ['https://marketlab-app.onrender.com'] as const

export function isWakeAllowed(url: string): boolean {
  return (wakeHosts as readonly string[]).includes(new URL(url).origin)
}
