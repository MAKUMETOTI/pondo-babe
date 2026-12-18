import type { Payload } from 'payload'

import { ga4, gsc, youtube } from './google'
import { facebook, instagram, tiktok } from './social'
import { storeSales } from './store'
import { makeRange, type SourceResult } from './types'

type Report = { generatedAt: string; range: ReturnType<typeof makeRange>; sources: SourceResult[] }

// Platform APIs are rate-limited and slow, so reports are cached in memory for an hour per range.
const cache = new Map<number, { at: number; report: Report }>()
const TTL = 60 * 60 * 1000

export const getPerformanceReport = async (payload: Payload, days = 28, fresh = false): Promise<Report> => {
  const hit = cache.get(days)
  if (!fresh && hit && Date.now() - hit.at < TTL) return hit.report

  const range = makeRange(days)
  // Store first, TikTok next: it's the brand's main channel.
  const sources = await Promise.all([
    storeSales(payload, range),
    tiktok(range),
    ga4(range),
    gsc(range),
    instagram(range),
    facebook(range),
    youtube(range),
  ])
  const report = { generatedAt: new Date().toISOString(), range, sources }
  cache.set(days, { at: Date.now(), report })
  return report
}
