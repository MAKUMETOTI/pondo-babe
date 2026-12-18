import type { Metadata } from 'next'

import { LegalPage } from '@/components/LegalPage'
import { siteConfig } from '@/lib/site'
import React from 'react'

export const metadata: Metadata = {
  title: 'Returns and Exchanges',
  description: 'PondoBabe returns policy: unopened, unworn hair can be returned within 7 days of Paxi collection. Contact us on WhatsApp to start a return.',
  alternates: { canonical: '/returns' },
}

export default function Returns() {
  return (
    <LegalPage title="Returns and exchanges" updated="December 2026">
      <p>For hygiene reasons we can only accept hair that is unopened, unworn and in its original packaging, within {siteConfig.returnDays} days of collecting your parcel.</p>
      <h2>How to return</h2>
      <ol>
        <li>WhatsApp us on {siteConfig.whatsappDisplay} with your order number and the reason for the return.</li>
        <li>We send you the Paxi return details.</li>
        <li>Once we receive and check the item, we refund you to your original payment method within 7 working days, or swap it for another length.</li>
      </ol>
      <h2>Faulty items</h2>
      <p>If your ponytail arrives damaged or faulty, tell us within 48 hours of collection with photos and we will replace it at no cost, as the Consumer Protection Act requires.</p>
      <h2>Delivery fees</h2>
      <p>The R100 Paxi delivery fee is not refundable unless the item was faulty or we sent the wrong item.</p>
    </LegalPage>
  )
}
