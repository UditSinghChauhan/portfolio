import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { featuredProjects, site } from '@/lib/content'
import { siteUrl } from '@/lib/site-url'

export const alt = `${site.name}: ${site.positioning}`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const fontDir = join(process.cwd(), 'src/assets/fonts')
const regular = await readFile(join(fontDir, 'SchibstedGrotesk-400.ttf'))
const semibold = await readFile(join(fontDir, 'SchibstedGrotesk-600.ttf'))

// Same type, grid and palette as the Phase 1 specimen OG (light theme).
export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '72px 80px 64px',
        background: '#fbfbfc',
        color: '#111114',
        fontFamily: 'Schibsted Grotesk',
      }}
    >
      <svg width="56" height="56" viewBox="0 0 32 32">
        <path
          d="M8 8.5V17a5.5 5.5 0 0 0 11 0M19 8.5V23.5"
          fill="none"
          stroke="#111114"
          strokeWidth="3.5"
        />
        <rect x="22.5" y="19.5" width="4" height="4" fill="#0a5bd6" />
      </svg>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 88, fontWeight: 600, letterSpacing: '-0.035em', lineHeight: 1 }}>
          {site.name}
        </div>
        <div
          style={{ marginTop: 28, fontSize: 36, lineHeight: 1.25, color: '#46464e', maxWidth: 820 }}
        >
          {site.positioning}
        </div>
      </div>
      <div
        style={{ display: 'flex', justifyContent: 'space-between', fontSize: 22, color: '#6a6a73' }}
      >
        <span>{featuredProjects.map((p) => p.title).join(', ')}</span>
        <span style={{ color: '#46464e', fontWeight: 600 }}>{siteUrl().host}</span>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: 'Schibsted Grotesk', data: regular, weight: 400, style: 'normal' },
        { name: 'Schibsted Grotesk', data: semibold, weight: 600, style: 'normal' },
      ],
    },
  )
}
