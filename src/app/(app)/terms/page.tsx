import type { Metadata } from 'next'

import { LegalPage } from '@/components/LegalPage'
import React from 'react'

export const metadata: Metadata = {
  title: 'Terms and Conditions',
  description: 'Terms and conditions for buying clip-on ponytails from PondoBabe in South Africa, including pricing, payment, Paxi delivery and returns.',
  alternates: { canonical: '/terms' },
}

export default function Terms() {
  return (
    <LegalPage title="Terms and conditions" updated="December 2026">
      <h2>Prices</h2>
      <p>All prices are in South African rand. PayPal payments are charged in US dollars at the rate shown at checkout. Prices may change without notice, but you pay the price shown when you order.</p>
      <h2>Orders</h2>
      <p>Your order is confirmed once payment is received. If an item is out of stock after payment we will offer a swap or a full refund.</p>
      <h2>Delivery</h2>
      <p>We deliver to Paxi points at PEP and Tekkie Town stores in South Africa for R100. Parcels not collected within the Paxi holding period are returned to us and a re-delivery fee applies.</p>
      <h2>Returns</h2>
      <p>See our returns page. Your rights under the Consumer Protection Act are not affected.</p>
    </LegalPage>
  )
}
