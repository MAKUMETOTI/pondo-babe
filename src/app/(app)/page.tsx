import type { Metadata } from 'next'

import { JsonLd } from '@/components/JsonLd'
import { ProductGridItem } from '@/components/ProductGridItem'
import { WhatsAppOrderButton } from '@/components/WhatsAppOrder'
import { faqs, lengthGuide, wearSteps } from '@/lib/content'
import { faqSchema } from '@/lib/schema'
import { PAXI_DELIVERY_CENTS } from '@/lib/shipping'
import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

export const revalidate = 600

export const metadata: Metadata = {
  title: { absolute: 'Clip-On Ponytails South Africa | Straight, Curly & Brazilian Bouncy | PondoBabe' },
  description:
    'Shop clip-on ponytails online in South Africa from R200. Straight 26 to 32 inch, curly, and premium double drawn Brazilian Bouncy. Paxi delivery R100 nationwide.',
  alternates: { canonical: '/' },
}

const homeFaqs = faqs.slice(0, 5)

async function getProducts() {
  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'products',
      depth: 1,
      limit: 12,
      pagination: false,
      where: { _status: { equals: 'published' } },
      sort: 'createdAt',
      populate: { variants: { priceInZAR: true, inventory: true } },
    })
    return res.docs
  } catch {
    return []
  }
}

export default async function HomePage() {
  const products = await getProducts()
  const premium = products.find((p) => p.slug === 'brazilian-bouncy-clip-on-ponytail')

  return (
    <>
      <JsonLd data={faqSchema(homeFaqs)} />

      {/* Hero: text-only so the largest paint is instant (good LCP on mobile data). */}
      <section className="bg-secondary">
        <div className="container grid items-center gap-10 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-brand-gold">
              Clip-on ponytails, delivered across South Africa
            </p>
            <h1 className="text-4xl leading-[1.05] md:text-6xl">
              Clip-on ponytails <span className="font-[family-name:var(--font-script)] text-brand-rose font-normal">that slay</span> in five minutes
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">
              Sleek straight or bouncy curly ponytails from R200, and premium double drawn Brazilian Bouncy from R1,200. Clip in, pull the drawstring, go. No glue, no braids, no salon chair.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/shop" className="inline-flex min-h-12 items-center rounded-full bg-primary px-7 font-semibold text-primary-foreground">
                Shop ponytails
              </Link>
              <WhatsAppOrderButton variant="outline" className="min-h-12 rounded-full px-6" />
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <li>✦ Paxi delivery R{PAXI_DELIVERY_CENTS / 100}</li>
              <li>✦ Card, EFT, Apple Pay, Google Pay</li>
              <li>✦ Made for African hair</li>
            </ul>
          </div>
          <div aria-hidden className="relative mx-auto aspect-square w-full max-w-sm rounded-full bg-[radial-gradient(circle_at_30%_30%,var(--brand-rose),transparent_60%),radial-gradient(circle_at_70%_70%,var(--brand-gold),transparent_55%)] opacity-90">
            <div className="absolute inset-[18%] rounded-full border border-dashed border-brand-rose/60" />
            <span className="absolute inset-0 flex items-center justify-center font-display text-5xl text-foreground">PB</span>
          </div>
        </div>
      </section>

      <section className="container py-16" aria-labelledby="shop-heading">
        <h2 id="shop-heading" className="text-3xl md:text-4xl">
          Shop clip-on ponytails
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Every PondoBabe ponytail has a built-in comb and drawstring, so it holds on natural, relaxed, braided or short hair.
        </p>
        <ul className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <li key={p.id}>
              <ProductGridItem product={p} />
            </li>
          ))}
        </ul>
      </section>

      {premium && (
        <section className="bg-brand-deep text-[#f5e8dd]" aria-labelledby="premium-heading">
          <div className="container grid gap-8 py-16 md:grid-cols-2 md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-[#d8b17c]">Premium collection</p>
              <h2 id="premium-heading" className="mt-2 text-3xl md:text-5xl">
                Double Drawn Brazilian <span className="font-[family-name:var(--font-script)] font-normal text-[#e0b196]">Bouncy</span>
              </h2>
              <p className="mt-4 text-[#c9b3a6]">
                Full from root to tip, because the short strands are drawn out twice. Soft bounce that moves when you move.
              </p>
              <Link
                href={`/products/${premium.slug}`}
                className="mt-6 inline-flex min-h-12 items-center rounded-full bg-[#e0b196] px-7 font-semibold text-[#1c120e]"
              >
                Shop Brazilian Bouncy
              </Link>
            </div>
            <table className="w-full text-left">
              <caption className="sr-only">Brazilian Bouncy prices</caption>
              <thead>
                <tr className="border-b border-white/15 text-sm text-[#c9b3a6]">
                  <th className="py-2 font-normal">Length</th>
                  <th className="py-2 font-normal">2 bundles</th>
                  <th className="py-2 font-normal">3 bundles (fuller)</th>
                </tr>
              </thead>
              <tbody className="text-xl">
                <tr className="border-b border-white/10">
                  <th className="py-3 font-normal">14 inch</th>
                  <td className="py-3 text-[#d8b17c]">R1,200</td>
                  <td className="py-3 text-[#d8b17c]">R1,800</td>
                </tr>
                <tr>
                  <th className="py-3 font-normal">16 inch</th>
                  <td className="py-3 text-[#d8b17c]">R1,400</td>
                  <td className="py-3 text-[#d8b17c]">R2,100</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="container py-16" aria-labelledby="length-heading">
        <h2 id="length-heading" className="text-3xl md:text-4xl">
          Which ponytail length is right for you?
        </h2>
        <p className="mt-2 text-muted-foreground">Worn as a high ponytail on someone about 1.65 m tall.</p>
        <div className="mt-8 grid max-w-3xl gap-4">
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
      </section>

      <section className="bg-secondary" aria-labelledby="how-heading">
        <div className="container py-16">
          <h2 id="how-heading" className="text-3xl md:text-4xl">
            How to put on a clip-on ponytail
          </h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {wearSteps.map((s, i) => (
              <li key={s.name} className="border-t-2 border-brand-rose pt-3">
                <h3 className="font-display text-xl">
                  {i + 1}. {s.name}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
          <Link className="mt-6 inline-block underline" href="/how-to-wear-a-clip-on-ponytail">
            Read the full wear guide
          </Link>
        </div>
      </section>

      <section className="container max-w-3xl py-16" aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="text-3xl md:text-4xl">
          Clip-on ponytail questions, answered
        </h2>
        <div className="mt-6 divide-y border-y">
          {homeFaqs.map((f, i) => (
            <details key={f.q} className="group py-4" open={i === 0}>
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-medium">
                <h3 className="text-lg">{f.q}</h3>
                <span aria-hidden className="text-2xl text-brand-rose transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
        <Link className="mt-6 inline-block underline" href="/faq">
          See all questions
        </Link>
      </section>
    </>
  )
}
