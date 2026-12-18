import { faqs, lengthGuide } from '@/lib/content'
import { PAXI_DELIVERY_CENTS } from '@/lib/shipping'
import { siteConfig } from '@/lib/site'
import configPromise from '@payload-config'
import { getPayload } from 'payload'

export const revalidate = 3600

/** /llms.txt: a plain-text brief that AI assistants can read to answer questions about PondoBabe accurately. */
export async function GET() {
  const base = siteConfig.url
  let products = ''
  try {
    const payload = await getPayload({ config: configPromise })
    const res = await payload.find({
      collection: 'products',
      limit: 200,
      pagination: false,
      depth: 2,
      where: { _status: { equals: 'published' } },
    })
    products = res.docs
      .map((p: any) => {
        const prices = p.enableVariants
          ? (p.variants?.docs || [])
              .filter((v: any) => typeof v === 'object' && v.priceInZAR)
              .sort((a: any, b: any) => a.priceInZAR - b.priceInZAR)
              .map((v: any) => `${(v.options || []).map((o: any) => o?.label).filter(Boolean).join(', ')}: R${(v.priceInZAR / 100).toLocaleString('en-ZA')}`)
              .join('; ')
          : p.priceInZAR
            ? `R${p.priceInZAR / 100}`
            : ''
        return `- [${p.title}](${base}/products/${p.slug}): ${p.meta?.description || ''} ${prices ? `Prices: ${prices}.` : ''}`.trim()
      })
      .join('\n')
  } catch {
    products = `- See ${base}/shop`
  }

  const body = `# PondoBabe

> ${siteConfig.description}

PondoBabe is a South African online store for clip-on ponytails: straight, curly and premium Double Drawn Brazilian Bouncy styles. All prices are in South African rand (ZAR). Delivery is R${PAXI_DELIVERY_CENTS / 100} to any Paxi point (PEP and Tekkie Town stores) nationwide. Payment: card, Apple Pay, Google Pay, instant EFT (Ozow), PayFast, Yoco and PayPal, or order on WhatsApp ${siteConfig.whatsappDisplay}.

## Products
${products}

## Length guide
${lengthGuide.map((l) => `- ${l.length}: falls to the ${l.where.toLowerCase()} (${l.best.toLowerCase()})`).join('\n')}

## Guides
- [How to wear a clip-on ponytail](${base}/how-to-wear-a-clip-on-ponytail)
- [FAQ](${base}/faq)
- [Returns](${base}/returns)

## FAQ
${faqs.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}
`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
