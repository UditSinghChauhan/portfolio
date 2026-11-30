import { getImageProps, type ImageProps } from 'next/image'
import { preload as preloadResource } from 'react-dom'

type PictureProps = Omit<ImageProps, 'style' | 'priority' | 'preload'> & {
  /** Preload with high priority (the LCP image). */
  preload?: boolean
}

/**
 * next/image's optimisation (srcSet, AVIF/WebP, sizes) rendered as a plain <img> from a server component.
 * Why not <Image>: it writes inline `style` attributes, which the site's CSP (default-src 'self') blocks,
 * and it ships client JavaScript. Sizing and `fill` positioning come from classes instead.
 */
export function Picture({ preload = false, className, ...options }: PictureProps) {
  const { props } = getImageProps({
    ...options,
    loading: preload ? 'eager' : (options.loading ?? 'lazy'),
    fetchPriority: preload ? 'high' : options.fetchPriority,
  })
  // Inline styles are dropped on purpose (see above); `fill` images get `absolute inset-0 size-full`.
  const { style: _inlineStyle, ...attrs } = props
  void _inlineStyle

  if (preload) {
    preloadResource(attrs.src, {
      as: 'image',
      imageSrcSet: attrs.srcSet,
      imageSizes: attrs.sizes,
      fetchPriority: 'high',
    })
  }

  const fillClasses = options.fill ? 'absolute inset-0 size-full' : ''
  // eslint-disable-next-line @next/next/no-img-element -- this is next/image's own output, without inline styles
  return <img {...attrs} alt={options.alt} className={`${fillClasses} ${className ?? ''}`.trim()} />
}
