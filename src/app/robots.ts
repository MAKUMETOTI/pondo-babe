/* eslint-disable no-restricted-exports */
import type { MetadataRoute } from 'next'

import { siteConfig } from '@/lib/site'

/** Open to search engines and AI assistants; private areas stay out of the index. */
export default function robots(): MetadataRoute.Robots {
  const disallow = ['/admin', '/api', '/account', '/checkout', '/orders', '/find-order', '/login', '/logout', '/create-account', '/next']
  return {
    host: siteConfig.url,
    rules: [
      { userAgent: '*', allow: '/', disallow },
      // Named explicitly so AI search can cite PondoBabe products and guides.
      { userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'], allow: '/', disallow },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
  }
}
