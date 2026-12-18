import { Banner } from '@payloadcms/ui'
import React from 'react'

import { SeedButton } from './SeedButton'
import './index.scss'

const baseClass = 'before-dashboard'

export const BeforeDashboard: React.FC = () => {
  return (
    <div className={baseClass}>
      <Banner className={`${baseClass}__banner`} type="success">
        <h4>Welcome to the PondoBabe admin</h4>
      </Banner>
      <ul className={`${baseClass}__instructions`}>
        <li>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href="/admin/performance">Open the performance dashboard</a>
          {' for sales, Google Analytics, Search Console, TikTok, Instagram, Facebook and YouTube in one place.'}
        </li>
        <li>
          {'New orders arrive under Orders. Payments show under Transactions with the PayFast, Yoco, Ozow or PayPal reference.'}
        </li>
        <li>
          <SeedButton />
          {' to load the PondoBabe ponytail catalogue with placeholder images (development only; it clears existing data).'}
        </li>
      </ul>
    </div>
  )
}
