import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import { redirect } from 'next/navigation'
import React from 'react'

import { getPerformanceReport } from '@/analytics'
import type { Metric, Series, SourceResult } from '@/analytics/types'

import './index.scss'

const base = 'pb-perf'
const RANGES = [7, 28, 90]

const fmt = (m: Pick<Metric, 'format'>, v: number) => {
  switch (m.format) {
    case 'currency':
      return `R${Math.round(v / 100).toLocaleString('en-ZA')}`
    case 'percent':
      return `${(v * 100).toFixed(1)}%`
    case 'position':
      return v.toFixed(1)
    default:
      return Math.round(v).toLocaleString('en-ZA')
  }
}

const Change: React.FC<{ m: Metric }> = ({ m }) => {
  if (m.previous === undefined || m.previous === 0) return null
  const pct = ((m.value - m.previous) / Math.abs(m.previous)) * 100
  // For search position, lower is better.
  const good = m.format === 'position' ? pct < 0 : pct > 0
  return (
    <span className={`${base}__change ${good ? 'is-up' : pct === 0 ? '' : 'is-down'}`}>
      {pct > 0 ? '▲' : pct < 0 ? '▼' : ''} {Math.abs(pct).toFixed(0)}% vs previous
    </span>
  )
}

const Spark: React.FC<{ series: Series }> = ({ series }) => {
  const pts = series.points
  if (pts.length < 2) return null
  const w = 600
  const h = 120
  const max = Math.max(...pts.map((p) => p.value), 1)
  const path = pts
    .map((p, i) => `${i ? 'L' : 'M'}${((i / (pts.length - 1)) * w).toFixed(1)},${(h - (p.value / max) * (h - 8) - 4).toFixed(1)}`)
    .join(' ')
  return (
    <figure className={`${base}__chart`}>
      <figcaption>
        {series.label} <span>(peak {Math.round(max).toLocaleString('en-ZA')})</span>
      </figcaption>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={series.label}>
        <path d={`${path} L${w},${h} L0,${h} Z`} className={`${base}__area`} />
        <path d={path} className={`${base}__line`} />
      </svg>
      <div className={`${base}__axis`}>
        <span>{pts[0].date}</span>
        <span>{pts[pts.length - 1].date}</span>
      </div>
    </figure>
  )
}

const SourceCard: React.FC<{ s: SourceResult; wide?: boolean }> = ({ s, wide }) => (
  <section className={`${base}__card ${wide ? 'is-wide' : ''}`} aria-labelledby={`src-${s.id}`}>
    <header>
      <h2 id={`src-${s.id}`}>{s.name}</h2>
      <span className={`${base}__status is-${s.status}`}>
        {s.status === 'ok' ? 'Live' : s.status === 'not_connected' ? 'Not connected' : 'Error'}
      </span>
    </header>
    {s.status !== 'ok' ? (
      <p className={`${base}__msg`}>{s.message}</p>
    ) : (
      <>
        <div className={`${base}__metrics`}>
          {s.metrics.map((m) => (
            <div key={m.label} className={`${base}__metric`}>
              <span className={`${base}__label`}>{m.label}</span>
              <strong>{fmt(m, m.value)}</strong>
              <Change m={m} />
            </div>
          ))}
        </div>
        {s.series && <Spark series={s.series} />}
        {s.table && s.table.rows.length > 0 && (
          <div className={`${base}__table`}>
            <h3>{s.table.title}</h3>
            <table>
              <thead>
                <tr>
                  {s.table.columns.map((c) => (
                    <th key={c}>{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {s.table.rows.map((r, i) => (
                  <tr key={i}>
                    {s.table!.columns.map((c) => (
                      <td key={c}>{String(r[c] ?? '')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </>
    )}
  </section>
)

export const PerformanceView: React.FC<AdminViewServerProps> = async ({
  initPageResult,
  params,
  searchParams,
}) => {
  const { req, visibleEntities } = initPageResult
  if (!req.user || (req.user as any).roles?.includes?.('admin') === false) redirect('/admin')

  const daysParam = Number((searchParams as Record<string, string> | undefined)?.days)
  const days = RANGES.includes(daysParam) ? daysParam : 28
  const fresh = (searchParams as Record<string, string> | undefined)?.refresh === '1'
  const report = await getPerformanceReport(req.payload, days, fresh)
  const [store, ...channels] = report.sources
  const connected = report.sources.filter((s) => s.status === 'ok').length

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={req.payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <Gutter className={base}>
        <div className={`${base}__top`}>
          <div>
            <h1>Performance</h1>
            <p>
              {report.range.start} to {report.range.end}, compared with the {days} days before. {connected} of{' '}
              {report.sources.length} sources live. Updated{' '}
              {new Date(report.generatedAt).toLocaleString('en-ZA', { timeZone: 'Africa/Johannesburg' })}.
            </p>
          </div>
          <nav className={`${base}__ranges`} aria-label="Date range">
            {RANGES.map((d) => (
              <a key={d} href={`?days=${d}`} aria-current={d === days ? 'page' : undefined}>
                {d} days
              </a>
            ))}
            <a href={`?days=${days}&refresh=1`}>Refresh</a>
          </nav>
        </div>
        <div className={`${base}__grid`}>
          <SourceCard s={store} wide />
          {channels.map((s) => (
            <SourceCard key={s.id} s={s} wide={s.id === 'tiktok' || s.id === 'ga4'} />
          ))}
        </div>
      </Gutter>
    </DefaultTemplate>
  )
}

export default PerformanceView
