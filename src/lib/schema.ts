import { PAXI_DELIVERY_CENTS } from './shipping'
import { sameAs, siteConfig } from './site'

/**
 * schema.org builders. Every page gets Organization + WebSite from the root layout;
 * product, FAQ, how-to and breadcrumb schema are added per page.
 */

const url = (path = '/') => new URL(path, siteConfig.url).toString()
const ORG_ID = url('/#organization')

export const organizationSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'OnlineStore',
  '@id': ORG_ID,
  name: siteConfig.name,
  url: url('/'),
  logo: url('/favicon.svg'),
  description: siteConfig.description,
  email: siteConfig.email,
  areaServed: { '@type': 'Country', name: 'South Africa' },
  currenciesAccepted: 'ZAR',
  paymentAccepted: 'Credit card, Debit card, Apple Pay, Google Pay, Instant EFT, PayPal',
  sameAs,
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer service',
    telephone: `+${siteConfig.whatsapp}`,
    areaServed: 'ZA',
    availableLanguage: ['English', 'isiZulu', 'isiXhosa'],
  },
  hasMerchantReturnPolicy: returnPolicy(),
})

export const websiteSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': url('/#website'),
  name: siteConfig.name,
  url: url('/'),
  inLanguage: 'en-ZA',
  publisher: { '@id': ORG_ID },
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: url('/shop?q={search_term_string}') },
    'query-input': 'required name=search_term_string',
  },
})

export const returnPolicy = () => ({
  '@type': 'MerchantReturnPolicy',
  applicableCountry: 'ZA',
  returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
  merchantReturnDays: siteConfig.returnDays,
  returnMethod: 'https://schema.org/ReturnByMail',
  returnFees: 'https://schema.org/ReturnShippingFees',
})

export const shippingDetails = () => ({
  '@type': 'OfferShippingDetails',
  shippingRate: { '@type': 'MonetaryAmount', value: (PAXI_DELIVERY_CENTS / 100).toFixed(2), currency: 'ZAR' },
  shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'ZA' },
  deliveryTime: {
    '@type': 'ShippingDeliveryTime',
    handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 2, unitCode: 'DAY' },
    transitTime: { '@type': 'QuantitativeValue', minValue: 3, maxValue: 7, unitCode: 'DAY' },
  },
})

type ProductInput = {
  slug: string
  title: string
  description: string
  images: string[]
  sku?: string
  /** Price in cents, for products without variants. */
  priceCents?: number | null
  inStock: boolean
  variants?: { sku?: string; name: string; priceCents: number; inStock: boolean }[]
}

const offer = (priceCents: number, inStock: boolean, pageUrl: string) => ({
  '@type': 'Offer',
  url: pageUrl,
  price: (priceCents / 100).toFixed(2),
  priceCurrency: 'ZAR',
  availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
  itemCondition: 'https://schema.org/NewCondition',
  seller: { '@id': ORG_ID },
  shippingDetails: shippingDetails(),
  hasMerchantReturnPolicy: returnPolicy(),
})

/** Product, or ProductGroup with variants, so Google can show every length and price. */
export const productSchema = (p: ProductInput) => {
  const pageUrl = url(`/products/${p.slug}`)
  const brand = { '@type': 'Brand', name: siteConfig.name }

  if (p.variants?.length) {
    return {
      '@context': 'https://schema.org',
      '@type': 'ProductGroup',
      '@id': `${pageUrl}#product`,
      name: p.title,
      description: p.description,
      url: pageUrl,
      image: p.images,
      brand,
      productGroupID: p.sku || p.slug,
      variesBy: ['https://schema.org/size'],
      hasVariant: p.variants.map((v) => ({
        '@type': 'Product',
        name: `${p.title}, ${v.name}`,
        sku: v.sku,
        size: v.name,
        image: p.images[0],
        offers: offer(v.priceCents, v.inStock, pageUrl),
      })),
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${pageUrl}#product`,
    name: p.title,
    description: p.description,
    url: pageUrl,
    image: p.images,
    brand,
    sku: p.sku,
    ...(p.priceCents ? { offers: offer(p.priceCents, p.inStock, pageUrl) } : {}),
  }
}

export const breadcrumbSchema = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: url(it.path) })),
})

export const faqSchema = (faqs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
})

export const howToSchema = (name: string, steps: { name: string; text: string }[], totalTime = 'PT5M') => ({
  '@context': 'https://schema.org',
  '@type': 'HowTo',
  name,
  totalTime,
  step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text })),
})
