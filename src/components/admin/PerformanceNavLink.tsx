'use client'

import { Link } from '@payloadcms/ui'
import React from 'react'

/** Adds "Performance" to the top of the admin sidebar. */
export const PerformanceNavLink: React.FC = () => (
  <Link href="/admin/performance" className="nav__link" style={{ fontWeight: 600, marginBottom: 12 }}>
    Performance dashboard
  </Link>
)

export default PerformanceNavLink
