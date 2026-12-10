import type { MetadataRoute } from 'next'
import { pagedProjects } from '@/lib/content'
import { siteUrl } from '@/lib/site-url'

const staticRoutes = ['/', '/work', '/oss', '/about', '/resume', '/colophon']

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  return [...staticRoutes, ...pagedProjects.map((p) => `/work/${p.slug}`)].map((path) => ({
    url: new URL(path, base).toString(),
  }))
}
