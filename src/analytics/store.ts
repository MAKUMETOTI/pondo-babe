import type { Payload } from 'payload'

import type { DateRange, SourceResult } from './types'

/** Sales straight from the store's own orders, so this works from day one with no API keys. */
export const storeSales = async (payload: Payload, r: DateRange): Promise<SourceResult> => {
  const fetchOrders = (start: string, end: string) =>
    payload.find({
      collection: 'orders',
      depth: 1,
      limit: 2000,
      pagination: false,
      overrideAccess: true,
      where: {
        and: [
          { createdAt: { greater_than_equal: `${start}T00:00:00+02:00` } },
          { createdAt: { less_than_equal: `${end}T23:59:59+02:00` } },
        ],
      },
    })

  try {
    const [cur, prev] = await Promise.all([fetchOrders(r.start, r.end), fetchOrders(r.prevStart, r.prevEnd)])
    const paid = (docs: any[]) => docs.filter((o) => o.status !== 'cancelled' && o.status !== 'refunded')
    const revenue = (docs: any[]) => paid(docs).reduce((a, o) => a + (Number(o.amount) || 0), 0)
    const c = paid(cur.docs)
    const p = paid(prev.docs)

    const byDay = new Map<string, number>()
    for (const o of c) {
      const day = new Date(new Date(o.createdAt).getTime() + 2 * 3600_000).toISOString().slice(0, 10)
      byDay.set(day, (byDay.get(day) || 0) + (Number(o.amount) || 0))
    }

    const products = new Map<string, { units: number }>()
    for (const o of c)
      for (const item of o.items || []) {
        const title = typeof item.product === 'object' ? item.product?.title : `Product ${item.product}`
        const row = products.get(title) || { units: 0 }
        row.units += Number(item.quantity) || 0
        products.set(title, row)
      }

    const customers = new Set(c.map((o) => (typeof o.customer === 'object' ? o.customer?.email : o.customer) || o.customerEmail))

    return {
      id: 'store',
      name: 'Store sales',
      status: 'ok',
      metrics: [
        { label: 'Revenue', value: revenue(c), previous: revenue(p), format: 'currency' },
        { label: 'Orders', value: c.length, previous: p.length },
        {
          label: 'Average order',
          value: c.length ? Math.round(revenue(c) / c.length) : 0,
          previous: p.length ? Math.round(revenue(p) / p.length) : 0,
          format: 'currency',
        },
        { label: 'Customers', value: customers.size },
      ],
      series: {
        label: 'Revenue per day',
        points: [...byDay.entries()].sort().map(([date, value]) => ({ date, value: value / 100 })),
      },
      table: {
        title: 'Best sellers',
        columns: ['Product', 'Units sold'],
        rows: [...products.entries()]
          .sort((a, b) => b[1].units - a[1].units)
          .slice(0, 8)
          .map(([Product, v]) => ({ Product, 'Units sold': v.units })),
      },
    }
  } catch (err) {
    return { id: 'store', name: 'Store sales', status: 'error', message: (err as Error).message, metrics: [] }
  }
}
