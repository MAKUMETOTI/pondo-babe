import type { Metadata } from 'next'

import { LegalPage } from '@/components/LegalPage'
import { siteConfig } from '@/lib/site'
import React from 'react'

export const metadata: Metadata = {
  title: 'Privacy Policy (POPIA)',
  description: 'How PondoBabe collects, uses and protects your personal information under the Protection of Personal Information Act (POPIA).',
  alternates: { canonical: '/privacy' },
}

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy" updated="December 2026">
      <p>PondoBabe respects your privacy and processes personal information in line with the Protection of Personal Information Act 4 of 2013 (POPIA).</p>
      <h2>What we collect</h2>
      <p>Your name, email address, phone number and Paxi delivery point so we can fulfil your order, plus anonymous analytics about how the site is used. Payments are processed by PayFast, Yoco, Ozow or PayPal; we never see or store your card number.</p>
      <h2>How we use it</h2>
      <ul>
        <li>To process, deliver and support your orders.</li>
        <li>To send order updates by email, SMS or WhatsApp.</li>
        <li>To send marketing, only if you opt in. You can opt out at any time.</li>
        <li>To measure and improve the site with Google Analytics and social media pixels, only with your consent.</li>
      </ul>
      <h2>Your rights</h2>
      <p>You may ask to see, correct or delete your personal information, and you may object to processing or lodge a complaint with the Information Regulator of South Africa.</p>
      <h2>Contact</h2>
      <p>Information Officer: PondoBabe, {siteConfig.email}, WhatsApp {siteConfig.whatsappDisplay}.</p>
    </LegalPage>
  )
}
