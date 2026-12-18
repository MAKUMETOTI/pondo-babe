import type { Media, Product } from '@/payload-types'

import { RenderBlocks } from '@/blocks/RenderBlocks'
import { GridTileImage } from '@/components/Grid/tile'
import { Gallery } from '@/components/product/Gallery'
import { ProductDescription } from '@/components/product/ProductDescription'
import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React, { Suspense } from 'react'
import { JsonLd } from '@/components/JsonLd'
import { WhatsAppOrderButton } from '@/components/WhatsAppOrder'
import { breadcrumbSchema, productSchema } from '@/lib/schema'
import { PAXI_DELIVERY_CENTS } from '@/lib/shipping'
import { siteConfig } from '@/lib/site'
import { lexicalToText } from '@/utilities/lexicalToText'
import { Metadata } from 'next'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery = product.gallery?.filter((item) => typeof item.image === 'object') || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const canIndex = product._status === 'published'

  const seoImage = metaImage || (gallery.length ? (gallery[0]?.image as Media) : undefined)

  return {
    description: product.meta?.description || '',
    openGraph: seoImage?.url
      ? {
          images: [
            {
              alt: seoImage?.alt,
              height: seoImage.height!,
              url: seoImage?.url,
              width: seoImage.width!,
            },
          ],
        }
      : null,
    robots: {
      follow: canIndex,
      googleBot: {
        follow: canIndex,
        index: canIndex,
      },
      index: canIndex,
    },
    title: product.meta?.title || product.title,
    alternates: { canonical: `/products/${slug}` },
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const product = await queryProductBySlug({ slug })

  if (!product) return notFound()

  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({
        ...item,
        image: item.image as Media,
      })) || []

  const metaImage = typeof product.meta?.image === 'object' ? product.meta?.image : undefined
  const hasStock = product.enableVariants
    ? product?.variants?.docs?.some((variant) => {
        if (typeof variant !== 'object') return false
        return variant.inventory && variant?.inventory > 0
      })
    : product.inventory! > 0

  const description = product.meta?.description || lexicalToText(product.description).slice(0, 300)
  const images = [metaImage?.url, ...gallery.map((g) => g.image?.url)]
    .filter(Boolean)
    .map((u) => new URL(u as string, siteConfig.url).toString())

  const variants = product.enableVariants
    ? (product.variants?.docs || [])
        .filter((v): v is Exclude<typeof v, number | string> => typeof v === 'object' && Boolean(v?.priceInZAR))
        .map((v) => ({
          name: (v.options || []).map((o: any) => (typeof o === 'object' ? o.label : '')).filter(Boolean).join(', ') || v.title || '',
          priceCents: v.priceInZAR as number,
          inStock: (v.inventory ?? 0) > 0,
          sku: `${product.slug}-${v.id}`,
        }))
    : undefined

  const jsonLd = [
    productSchema({
      slug: product.slug!,
      title: product.title,
      description,
      images,
      sku: product.slug!,
      priceCents: product.priceInZAR,
      inStock: Boolean(hasStock),
      variants,
    }),
    breadcrumbSchema([
      { name: 'Home', path: '/' },
      { name: 'Shop', path: '/shop' },
      { name: product.title, path: `/products/${product.slug}` },
    ]),
  ]

  const relatedProducts =
    product.relatedProducts?.filter((relatedProduct) => typeof relatedProduct === 'object') ?? []

  return (
    <React.Fragment>
      <JsonLd data={jsonLd} />
      <div className="container pt-8 pb-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1">
            <li><Link className="hover:underline" href="/">Home</Link> ›</li>
            <li><Link className="hover:underline" href="/shop">Shop</Link> ›</li>
            <li aria-current="page" className="text-foreground">{product.title}</li>
          </ol>
        </nav>
        <div className="flex flex-col gap-12 rounded-lg border p-8 md:py-12 lg:flex-row lg:gap-8 bg-card">
          <div className="h-full w-full basis-full lg:basis-1/2">
            <Suspense
              fallback={
                <div className="relative aspect-square h-full max-h-[550px] w-full overflow-hidden" />
              }
            >
              {Boolean(gallery?.length) && <Gallery gallery={gallery} />}
            </Suspense>
          </div>

          <div className="basis-full lg:basis-1/2">
            <ProductDescription product={product} />
            <div className="mt-6 flex flex-col gap-3 rounded-lg bg-accent p-4 text-sm">
              <p>
                <strong>Paxi delivery R{(PAXI_DELIVERY_CENTS / 100).toFixed(0)}</strong> to any PEP or Tekkie Town Paxi point in South Africa, usually in 3 to 7 working days.
              </p>
              <WhatsAppOrderButton variant="outline" className="self-start" product={{ title: product.title }} />
            </div>
          </div>
        </div>
      </div>

      {product.layout?.length ? <RenderBlocks blocks={product.layout} /> : <></>}

      {relatedProducts.length ? (
        <div className="container">
          <RelatedProducts products={relatedProducts as Product[]} />
        </div>
      ) : (
        <></>
      )}
    </React.Fragment>
  )
}

function RelatedProducts({ products }: { products: Product[] }) {
  if (!products.length) return null

  return (
    <div className="py-8">
      <h2 className="mb-4 text-2xl font-bold">You might also love</h2>
      <ul className="flex w-full gap-4 overflow-x-auto pt-1">
        {products.map((product) => (
          <li
            className="aspect-square w-full flex-none min-[475px]:w-1/2 sm:w-1/3 md:w-1/4 lg:w-1/5"
            key={product.id}
          >
            <Link className="relative h-full w-full" href={`/products/${product.slug}`}>
              <GridTileImage
                label={{
                  amount: product.priceInZAR!,
                  title: product.title,
                }}
                media={product.meta?.image as Media}
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

const queryProductBySlug = async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'products',
    depth: 3,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [
        {
          slug: {
            equals: slug,
          },
        },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    populate: {
      variants: {
        title: true,
        priceInZAR: true,
        inventory: true,
        options: true,
      },
    },
  })

  return result.docs?.[0] || null
}
