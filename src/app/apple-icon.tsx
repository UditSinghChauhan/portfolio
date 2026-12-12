import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// The monogram on paper; iOS rounds the corners itself.
export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#fbfbfc',
      }}
    >
      <svg width="132" height="132" viewBox="0 0 32 32">
        <path
          d="M8 8.5V17a5.5 5.5 0 0 0 11 0M19 8.5V23.5"
          fill="none"
          stroke="#111114"
          strokeWidth="3.5"
        />
        <rect x="22.5" y="19.5" width="4" height="4" fill="#0a5bd6" />
      </svg>
    </div>,
    size,
  )
}
