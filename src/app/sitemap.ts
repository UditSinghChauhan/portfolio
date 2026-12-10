import type { MetadataRoute } from 'next'
import { allProjects } from '@/lib/content'
import { siteUrl } from '@/lib/site-url'

const staticRoutes = ['/', '/work', '/oss', '/about', '/resume', '/colophon']

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl()
  return [...staticRoutes, ...allProjects.map((p) => `/work/${p.slug}`)].map((path) => ({
    url: new URL(path, base).toString(),
  }))
}
