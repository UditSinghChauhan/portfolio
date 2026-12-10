import { getImageProps, type ImageProps, type StaticImageData } from 'next/image'
import { preload as preloadResource } from 'react-dom'

type ArtDirection = {
  /** Media query for the alternative source, e.g. "(max-width: 767px)". */
  media: string
  src: StaticImageData
  sizes: string
}

type PictureProps = Omit<ImageProps, 'style' | 'priority' | 'preload'> & {
  /** Preload with high priority (the LCP image). */
  preload?: boolean
  /** A dedicated source for one media query (art direction), e.g. a small file for phones. */
  art?: ArtDirection
}

/**
 * next/image's optimisation (srcSet, AVIF/WebP, sizes) rendered as a plain <img> from a server component.
 * Why not <Image>: it writes inline `style` attributes, which the site's CSP (default-src 'self') blocks,
 * and it ships client JavaScript. Sizing and `fill` positioning come from classes instead.
 *
 * Format: the optimiser negotiates AVIF, then WebP, from the browser's Accept header on one URL, so no
 * per-format <source> is needed. With `art`, a <picture> adds one media-matched <source>.
 */
export function Picture({ preload = false, art, className, ...options }: PictureProps) {
  const { props } = getImageProps({
    ...options,
    loading: preload ? 'eager' : (options.loading ?? 'lazy'),
    fetchPriority: preload ? 'high' : options.fetchPriority,
  })
  // Inline styles are dropped on purpose (see above); `fill` images get `absolute inset-0 size-full`.
  const { style: _inlineStyle, ...attrs } = props
  void _inlineStyle

  const small = art
    ? getImageProps({ src: art.src, alt: '', sizes: art.sizes, quality: options.quality }).props
    : null
  const otherwise = art ? `not all and ${art.media}` : undefined

  if (preload) {
    // With art direction, each source preloads only where its media query matches.
    if (small && art) {
      preloadResource(small.src, {
        as: 'image',
        imageSrcSet: small.srcSet,
        imageSizes: small.sizes,
        fetchPriority: 'high',
        media: art.media,
      })
    }
    preloadResource(attrs.src, {
      as: 'image',
      imageSrcSet: attrs.srcSet,
      imageSizes: attrs.sizes,
      fetchPriority: 'high',
      media: otherwise,
    })
  }

  const fillClasses = options.fill ? 'absolute inset-0 size-full' : ''
  const classes = `${fillClasses} ${className ?? ''}`.trim()
  // eslint-disable-next-line @next/next/no-img-element -- this is next/image's own output, without inline styles
  const img = <img {...attrs} alt={options.alt} className={classes} />
  if (!small || !art) return img
  return (
    <picture>
      <source
        media={art.media}
        srcSet={small.srcSet}
        sizes={small.sizes}
        width={small.width}
        height={small.height}
      />
      {img}
    </picture>
  )
}
