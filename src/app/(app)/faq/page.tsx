import type { Metadata } from 'next'

import { JsonLd } from '@/components/JsonLd'
import { WhatsAppOrderButton } from '@/components/WhatsAppOrder'
import { faqs } from '@/lib/content'
import { breadcrumbSchema, faqSchema } from '@/lib/schema'
import Link from 'next/link'
import React from 'react'

export const metadata: Metadata = {
  title: 'Clip-On Ponytail FAQ: Prices, Paxi Delivery and Care',
  description:
    'Answers to common questions about PondoBabe clip-on ponytails: prices from R200, Brazilian Bouncy bundles, Paxi delivery for R100, payment options, returns and care.',
  alternates: { canonical: '/faq' },
}

const anchor = (q: string) => (q.toLowerCase().includes('paxi') ? 'delivery' : undefined)

export default function FAQPage() {
  return (
    <div className="container max-w-3xl py-12">
      <JsonLd data={[faqSchema(faqs), breadcrumbSchema([{ name: 'Home', path: '/' }, { name: 'FAQ', path: '/faq' }])]} />
      <h1 className="text-4xl md:text-5xl mb-4">Clip-on ponytail questions, answered</h1>
      <p className="text-lg text-muted-foreground mb-8">
        Everything South African babes ask us about prices, lengths, delivery and care. Still stuck? <Link className="underline" href="/how-to-wear-a-clip-on-ponytail">See the step-by-step wear guide</Link> or chat to us on WhatsApp.
      </p>
      <div className="divide-y border-y">
        {faqs.map((f, i) => (
          <details key={f.q} id={anchor(f.q)} className="group py-5" open={i < 3}>
            <summary className="cursor-pointer list-none text-lg font-medium min-h-11 flex items-center justify-between gap-4">
              <h2 className="font-sans text-lg">{f.q}</h2>
              <span aria-hidden className="text-brand-rose transition-transform group-open:rotate-45 text-2xl">+</span>
            </summary>
            <p className="mt-2 text-muted-foreground leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
      <div className="mt-10">
        <WhatsAppOrderButton />
      </div>
    </div>
  )
}
