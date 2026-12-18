import type { Metadata } from 'next'

import { JsonLd } from '@/components/JsonLd'
import { lengthGuide, wearSteps } from '@/lib/content'
import { breadcrumbSchema, howToSchema } from '@/lib/schema'
import Link from 'next/link'
import React from 'react'

export const metadata: Metadata = {
  title: 'How to Wear a Clip-On Ponytail in 5 Minutes (Natural & Relaxed Hair)',
  description:
    'Step-by-step guide to putting on a drawstring clip-on ponytail on natural 4C, relaxed or short hair, plus a length guide from 14 to 32 inch.',
  alternates: { canonical: '/how-to-wear-a-clip-on-ponytail' },
}

const title = 'How to wear a clip-on ponytail'

export default function HowToPage() {
  return (
    <article className="container max-w-3xl py-12">
      <JsonLd
        data={[
          howToSchema(title, wearSteps),
          breadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: title, path: '/how-to-wear-a-clip-on-ponytail' },
          ]),
        ]}
      />
      <h1 className="text-4xl md:text-5xl mb-4">{title}</h1>
      <p className="text-lg text-muted-foreground mb-8">
        A drawstring clip-on ponytail takes under five minutes: make a firm bun, slide in the comb, pull the drawstring tight and wrap the base. It works on natural, relaxed, braided and short hair.
      </p>
      <ol className="grid gap-6 mb-12">
        {wearSteps.map((s, i) => (
          <li key={s.name} className="border-t-2 border-brand-rose pt-4">
            <h2 className="text-2xl mb-1">
              {i + 1}. {s.name}
            </h2>
            <p className="text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
      <h2 className="text-3xl mb-4">Which length is right for you?</h2>
      <p className="text-muted-foreground mb-4">Measured from the clip to the tip, worn as a high ponytail on someone about 1.65 m tall.</p>
      <div className="grid gap-3 mb-10">
        {lengthGuide.map((l, i) => (
          <div key={l.length} className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-3">
            <strong>{l.length}</strong>
            <div>
              <div className="h-3 rounded-full bg-gradient-to-r from-brand-rose to-brand-gold" style={{ width: `${40 + i * 15}%` }} />
              <small className="text-muted-foreground">
                {l.where}. {l.best}.
              </small>
            </div>
          </div>
        ))}
      </div>
      <Link href="/shop" className="inline-flex min-h-11 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground">
        Shop clip-on ponytails
      </Link>
    </article>
  )
}
