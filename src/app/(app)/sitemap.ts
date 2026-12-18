/* eslint-disable no-restricted-exports */
import type { MetadataRoute } from 'next'

import { siteConfig } from '@/lib/site'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const revalidate = 3600

const STATIC = ['/', '/shop', '/faq', '/how-to-wear-a-clip-on-ponytail', '/returns', '/privacy', '/terms']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url
  const entries: MetadataRoute.Sitemap = STATIC.map((path) => ({
    url: `${base}${path}`,
    changeFrequency: path === '/' || path === '/shop' ? 'daily' : 'monthly',
    priority: path === '/' ? 1 : path === '/shop' ? 0.9 : 0.6,
  }))

  try {
    const payload = await getPayload({ config: configPromise })
    const [products, pages] = await Promise.all([
      payload.find({ collection: 'products', limit: 1000, pagination: false, depth: 0, where: { _status: { equals: 'published' } }, select: { slug: true, updatedAt: true } }),
      payload.find({ collection: 'pages', limit: 1000, pagination: false, depth: 0, where: { _status: { equals: 'published' } }, select: { slug: true, updatedAt: true } }),
    ])
    for (const p of products.docs)
      entries.push({ url: `${base}/products/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'weekly', priority: 0.8 })
    for (const p of pages.docs)
      if (p.slug && p.slug !== 'home' && !STATIC.includes(`/${p.slug}`))
        entries.push({ url: `${base}/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'monthly', priority: 0.5 })
  } catch {
    // Database unavailable at build time: static entries still ship.
  }
  return entries
}
